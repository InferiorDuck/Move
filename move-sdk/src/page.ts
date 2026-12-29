import {
  Data,
  cdp,
  command,
  delay,
  env,
  fs,
  listen,
  native,
  save,
  until,
  waitEvent,
} from './transport';
import { inputs } from './input';
import { Wire, call, evaluateIsolated, locate, release, state } from './targets';

export function pageFor(info: Data) {
  const { targetId: target, spaceId, label, openedBy } = info;
  const cmd = (method: string, args: Data = {}) => command(method, { ...args, target, spaceId });
  const send = (method: string, params?: Data) => cdp(target, method, params);
  const wire: Wire = {
    worlds: new Map(),
    cmd,
    send: (method: string, params: Data = {}) =>
      method.startsWith('Input.') ? cmd('input', { input: method, params }) : send(method, params),
  };
  const history: Data[] = [];
  const mine = (e: Data) => e.source === target && (!e.spaceId || e.spaceId === spaceId);
  listen((e) => {
    if (mine(e)) {
      history.push(e);
      if (history.length > 512) history.shift();
    }
  });
  async function perform(operation: () => Promise<any>) {
    await cmd('beginAction');
    const dialog = waitEvent((e) => mine(e) && e.event === 'dialog', 60000);
    try {
      await Promise.race([operation().then(() => delay(60)), dialog.promise]);
    } catch (error) {
      await cmd('receipt').catch(() => {});
      throw error;
    } finally {
      dialog.cancel();
    }
    return cmd('receipt');
  }
  const { mouse, keyboard, act } = inputs(wire, perform);
  async function evaluate(
    fn: Function | string,
    arg?: any,
    opts?: { isolated?: boolean; frameId?: string },
  ) {
    const expression = typeof fn === 'string' ? fn : '(' + fn + ')(' + JSON.stringify(arg) + ')';
    const params = {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    };
    const { result, exceptionDetails } = opts?.isolated === true
      ? await evaluateIsolated(wire, params, opts.frameId)
      : await send('Runtime.evaluate', params);
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  function waitForLoadState(state = 'load', o: Data = {}) {
    return until(
      async () =>
        !(await cmd('info')).loading &&
        (await evaluate(
          (s: string) =>
            document.readyState === 'complete' ||
            (s === 'domcontentloaded' && document.readyState === 'interactive'),
          state,
        )),
      o.timeout,
    );
  }
  async function navigate(method: string, args: Data, o: Data) {
    const res = await send(method, args);
    if (res.errorText) throw Error(res.errorText);
    await waitForLoadState(o.waitUntil, o);
    return cmd('info');
  }
  async function setFiles(backendNodeId: number, paths: string | string[], multiple: boolean) {
    const files = Array.isArray(paths) ? paths : [paths];
    if (!multiple && files.length > 1) throw Error('Expected a single file');
    const io = await fs();
    for (const path of files) if (!(await io.stat(path)).isFile()) throw Error('Expected file');
    return perform(() => cmd('setFiles', { backendNodeId, files }));
  }
  function chooser(e: Data) {
    const multiple = e.mode === 'selectMultiple';
    return {
      isMultiple: () => multiple,
      setFiles: (paths: string | string[]) => setFiles(e.backendNodeId, paths, multiple),
    };
  }
  function download(e: Data): Data {
    const detail = (op?: string) => cmd('download', { guid: e.guid, op });
    const done = () =>
      until(async () => {
        const d = await detail();
        return d.done ? d : null;
      });
    async function path() {
      const d = await done();
      if (d.failure) throw Error(d.failure);
      return d.path;
    }
    return {
      url: () => e.url,
      suggestedFilename: () => e.filename,
      saveAs: async (dest: string) => (await fs()).copyFile(await path(), dest),
      path,
      failure: async () => (await done()).failure ?? null,
      cancel: () => detail('cancel'),
      delete: async () => (await fs()).rm(await path(), { force: true }),
      page: () => page,
    };
  }
  async function waitForEvent(name: string, o: Data = {}) {
    const e = await waitEvent((e) => mine(e) && e.event === name, o.timeout).promise;
    return name === 'filechooser' ? chooser(e) : name === 'download' ? download(e) : e;
  }
  const page = {
    label,
    spaceId,
    openedBy: openedBy || null,
    targetId: target,
    url: async () => (await cmd('info')).url,
    title: async () => (await cmd('info')).title,
    info: () => cmd('info'),
    snapshot: (opts?: Data) => native.snapshot(target, opts),
    async screenshot(options: Data | string = {}) {
      const o = typeof options === 'string' ? { path: options } : options;
      const params: Data = {
        format: o.type ?? o.format ?? 'png',
        quality: o.quality,
        clip: o.clip,
      };
      if (o.fullPage) {
        const size = (await send('Page.getLayoutMetrics')).cssContentSize;
        params.clip = { ...size, scale: 1 };
        params.captureBeyondViewport = true;
      }
      const { data } = await send('Page.captureScreenshot', params);
      if (o.path || o.saveAs) await save(o.path || o.saveAs, data);
      return env.Buffer.from(data, 'base64');
    },
    goto: (url: string, o: Data = {}) => navigate('Page.navigate', { url }, o),
    reload: (o: Data = {}) => navigate('Page.reload', {}, o),
    waitForURL: (match: string | RegExp, o: Data = {}) =>
      until(async () => {
        const { url } = await cmd('info');
        return typeof match === 'string' ? url === match : match.test(url);
      }, o.timeout),
    waitForEvent,
    waitForLoadState,
    waitForSelector: (selector: string, o: Data = {}) =>
      until(async () => {
        const current = await state(wire, selector);
        return o.state === 'attached'
          ? current !== 'detached'
          : o.state === 'hidden'
            ? current !== 'visible'
            : current === (o.state ?? 'visible');
      }, o.timeout),
    waitForFunction: (fn: Function | string, arg?: any, o: Data = {}) =>
      until(() => evaluate(fn, arg), o.timeout),
    waitForTimeout: delay,
    click: (s: string, o?: Data) => act('click', s, null, o),
    dblclick: (s: string, o?: Data) => act('dblclick', s, null, o),
    hover: (s: string, o?: Data) => act('hover', s, null, o),
    dragAndDrop: (s: string, to: string, o?: Data) => act('dragAndDrop', s, to, o),
    fill: (s: string, v: string, o?: Data) => act('fill', s, v, o),
    selectOption: (s: string, v: any, o?: Data) => act('selectOption', s, v, o),
    focus: (s: string, o?: Data) => act('focus', s, null, o),
    press: (s: string, v: string, o?: Data) => act('press', s, v, o),
    async setInputFiles(s: string, paths: string | string[]) {
      const id = await locate(wire, s);
      if (!id) throw Error('No file input');
      try {
        const multiple = await call(wire, id, function (this: HTMLInputElement) {
          if (this.type !== 'file') throw Error('Expected a file input');
          return this.multiple;
        });
        const { node } = await send('DOM.describeNode', { objectId: id });
        return await setFiles(node.backendNodeId, paths, multiple);
      } finally {
        void release(wire, id);
      }
    },
    waitForFileChooser: (o?: Data) => waitForEvent('filechooser', o),
    close: () => cmd('close'),
    acceptDialog: (promptText?: string) => cmd('answer', { accept: true, promptText }),
    dismissDialog: () => cmd('answer', { accept: false }),
    mouse,
    keyboard,
    evaluate,
    async fetch(url: string, opts: Data = {}) {
      const { saveAs, ...init } = opts;
      const response = await evaluate(
        async ({ url, init }: Data) => {
          const r = await window.fetch(url, init);
          const bytes = new Uint8Array(await r.arrayBuffer());
          let binary = '';
          for (let i = 0; i < bytes.length; i += 16384)
            binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
          return {
            url: r.url,
            status: r.status,
            ok: r.ok,
            headers: Object.fromEntries(r.headers),
            data: btoa(binary),
          };
        },
        { url, init },
      );
      if (saveAs) await save(saveAs, response.data);
      const body = env.Buffer.from(response.data, 'base64');
      return {
        ...response,
        body,
        text: () => body.toString(),
        json: () => JSON.parse(body.toString()),
      };
    },
    cdp: send,
    events: () => history.slice(),
  };
  return page;
}
