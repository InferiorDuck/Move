import {
  Data,
  cdp,
  command,
  delay,
  env,
  fs,
  listen,
  native,
  pathMod,
  save,
  until,
  waitEvent,
} from './transport';
import { inputs } from './input';
import {
  Wire,
  call,
  evaluateIsolated,
  getMainFrameIdentity,
  locate,
  recordSnapshotRefs,
  release,
  state,
} from './targets';
import { UrlMatcher, createNetworkTracker, matchesUrl } from './waits';

let screenshotSeq = 0;
let fetchSeq = 0;

export function pageFor(info: Data) {
  const { targetId: target, spaceId, label, openedBy } = info;
  const cmd = (method: string, args: Data = {}) => command(method, { ...args, target, spaceId });
  const send = (method: string, params?: Data, opts?: { timeout?: number; signal?: AbortSignal }) =>
    cdp(target, method, params, opts);
  const wire: Wire = {
    worlds: new Map(),
    refs: new Map(),
    refGeneration: 0,
    lastLoaderId: '',
    cmd,
    send: (method: string, params: Data = {}, opts?: { timeout?: number; signal?: AbortSignal }) =>
      method.startsWith('Input.')
        ? cmd('input', { input: method, params })
        : send(method, params, opts),
  };

  const history: Data[] = [];
  const seenPopups = new Set<string>();
  let eventCursor = 0;
  let pendingDialog: Data | null = null;
  const mine = (e: Data) => e.source === target && (!e.spaceId || e.spaceId === spaceId);

  listen((e) => {
    if (!mine(e)) return;
    // Keep internal passive Network.* telemetry out of user-facing page.events() history.
    if (typeof e.event === 'string' && e.event.startsWith('Network.')) return;
    if (e.event === 'popup') {
      const popupKey = String(e.targetId ?? e.label ?? '');
      if (popupKey) {
        if (seenPopups.has(popupKey)) return;
        seenPopups.add(popupKey);
      }
    }
    if (e.event === 'dialog') {
      pendingDialog = { type: e.type ?? 'alert', message: e.message ?? '' };
    }
    history.push(e);
    if (history.length > 512) {
      history.shift();
      if (eventCursor > 0) eventCursor--;
    }
  });

  async function perform(operation: () => Promise<any>) {
    await network.ensureEnabled();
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
  const network = createNetworkTracker(target, wire);

  async function evaluate(
    fn: Function | string,
    arg?: any,
    opts?: {
      isolated?: boolean;
      frameId?: string;
      timeout?: number;
      signal?: AbortSignal;
      userGesture?: boolean;
    },
  ) {
    if (opts?.signal?.aborted) {
      throw Object.assign(new Error('evaluate aborted before dispatch'), {
        code: 'MOVE_CDP_ABORTED',
        dispatched: false,
      });
    }
    // Ensure passive network tracking is active BEFORE user evaluate() so
    // evaluate(() => fetch(...)) followed by waitForLoadState('networkidle')
    // never misses requests initiated by evaluate().
    if (opts?.userGesture !== false) {
      await network.ensureEnabled();
    }
    const expression = typeof fn === 'string' ? fn : '(' + fn + ')(' + JSON.stringify(arg) + ')';
    const params = {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: opts?.userGesture ?? true,
    };
    const callOpts = { timeout: opts?.timeout, signal: opts?.signal };
    const { result, exceptionDetails } =
      opts?.isolated === true
        ? await evaluateIsolated(wire, params, opts.frameId, callOpts)
        : await send('Runtime.evaluate', params, callOpts);
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  async function waitForLoadState(loadState = 'load', o: Data = {}) {
    if (loadState === 'networkidle') {
      return network.waitForIdle(o);
    }
    return until(
      async () =>
        !(await cmd('info')).loading &&
        (await evaluate(
          (s: string) =>
            document.readyState === 'complete' ||
            (s === 'domcontentloaded' && document.readyState === 'interactive'),
          loadState,
          { isolated: true, userGesture: false },
        )),
      o,
    );
  }

  async function navigate(method: string, args: Data, o: Data) {
    // Navigating invalidates any recorded @ref map for the previous document.
    wire.refs.clear();
    await network.ensureEnabled();
    const before = method === 'Page.navigate' ? await cmd('info').catch(() => ({})) : {};
    const leavingBlank =
      method === 'Page.navigate' &&
      before?.url === 'about:blank' &&
      typeof args?.url === 'string' &&
      args.url !== 'about:blank';
    const res = await send(method, args, { timeout: o.timeout, signal: o.signal });
    if (res.errorText) throw Error(res.errorText);
    if (leavingBlank) {
      await until(async () => {
        const cur = await cmd('info');
        return Boolean(cur.url && cur.url !== 'about:blank');
      }, o);
    }
    await waitForLoadState(o.waitUntil ?? 'load', o);
    return cmd('info');
  }

  async function setFiles(backendNodeId: number, paths: string | string[], multiple: boolean) {
    const files = Array.isArray(paths) ? paths : [paths];
    if (!multiple && files.length > 1) throw Error('Expected a single file');
    const io = await fs();
    const p = await pathMod();
    for (const filePath of files) {
      if (!p.isAbsolute(filePath)) {
        throw Object.assign(new Error(`File path must be absolute: ${filePath}`), {
          code: 'MOVE_INVALID_ARGUMENT',
        });
      }
      if (!(await io.stat(filePath)).isFile()) throw Error('Expected file');
    }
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
    const savedDestinations = new Set<string>();
    let tempDeleted = false;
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
      saveAs: async (dest: string) => {
        const io = await fs();
        const p = await pathMod();
        const src = await path();
        const absDest = p.resolve(dest);
        await io.mkdir(p.dirname(absDest), { recursive: true });
        await io.copyFile(src, absDest);
        savedDestinations.add(absDest);
        return absDest;
      },
      path,
      failure: async () => (await done()).failure ?? null,
      cancel: () => detail('cancel'),
      delete: async () => {
        if (tempDeleted) return;
        const d = await done();
        if (d.failure) throw Error(d.failure);
        // Only delete files explicitly owned by this task's isolated MoveDownloads
        // temporary folder; never touch files in the user's normal Downloads folder.
        if (d.isTaskTemp !== true) {
          throw Object.assign(
            new Error(`Refusing to delete non-task download file: ${d.path}`),
            { code: 'MOVE_DOWNLOAD_NOT_TASK_TEMP' },
          );
        }
        const p = await pathMod();
        const tempPath = p.resolve(d.path);
        if (savedDestinations.has(tempPath)) return;
        await (await fs()).rm(tempPath, { force: true });
        tempDeleted = true;
      },
      page: () => page,
    };
  }

  async function waitForEvent(name: string, o: Data = {}) {
    const e = await waitEvent((e) => mine(e) && e.event === name, o).promise;
    return name === 'filechooser' ? chooser(e) : name === 'download' ? download(e) : e;
  }

  async function resolveUniquePath(filePath: string, unique: boolean): Promise<string> {
    if (!unique) return filePath;
    const p = await pathMod();
    const parsed = p.parse(filePath);
    const suffix = `-${spaceId}-${Date.now()}-${++screenshotSeq}`;
    return p.join(parsed.dir, parsed.name + suffix + parsed.ext);
  }

  async function resolveSubtreeOpts(opts?: Data): Promise<Data | undefined> {
    if (!opts || typeof opts !== 'object') return opts;
    const rawRoot = opts.root ?? opts.selector;
    if (
      (opts.scope === 'subtree' || rawRoot !== undefined) &&
      typeof rawRoot === 'string' &&
      !/^(@|ref=)?\d+$/.test(rawRoot.trim())
    ) {
      const objectId = await locate(wire, rawRoot);
      if (!objectId) {
        return { ...opts, scope: 'subtree', root: { backendNodeId: -1 } };
      }
      try {
        const { node } = await send('DOM.describeNode', { objectId });
        const next: Data = { ...opts, scope: 'subtree', root: { backendNodeId: node.backendNodeId } };
        delete next.selector;
        return next;
      } finally {
        void release(wire, objectId);
      }
    }
    return opts;
  }

  const page = {
    label,
    spaceId,
    openedBy: openedBy || null,
    targetId: target,
    url: async () => (await cmd('info')).url,
    title: async () => (await cmd('info')).title,
    async info(opts?: { extended?: boolean }) {
      const base = await cmd('info');
      if (!opts?.extended) return base;
      const metrics = await evaluate(
        () => ({
          viewport: { width: window.innerWidth, height: window.innerHeight },
          scroll: { x: window.scrollX, y: window.scrollY },
        }),
        undefined,
        { isolated: true, userGesture: false },
      ).catch(() => ({ viewport: null, scroll: null }));
      return {
        ...base,
        viewport: metrics.viewport,
        scroll: metrics.scroll,
        dialog: pendingDialog ?? false,
      };
    },
    async snapshot(opts?: Data) {
      const identity = await getMainFrameIdentity(wire).catch(() => ({
        frameId: '',
        loaderId: '',
        url: '',
      }));
      const normalized = await resolveSubtreeOpts(opts);
      const snap = await native.snapshot(target, normalized);
      const isSubtree = Boolean(
        normalized && (normalized.scope === 'subtree' || normalized.root || normalized.subtree),
      );
      recordSnapshotRefs(wire, snap, identity, isSubtree);
      return snap;
    },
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
      const { data } = await send('Page.captureScreenshot', params, {
        timeout: o.timeout,
        signal: o.signal,
      });
      const rawDest = o.path || o.saveAs;
      let savedPath: string | undefined;
      if (rawDest) {
        savedPath = await resolveUniquePath(rawDest, !!o.uniquePath);
        await save(savedPath, data);
      }
      const buf = env.Buffer.from(data, 'base64');
      if (savedPath) {
        Object.defineProperty(buf, 'savedPath', { value: savedPath, enumerable: false });
      }
      return buf;
    },
    goto: (url: string, o: Data = {}) => navigate('Page.navigate', { url }, o),
    reload: (o: Data = {}) => navigate('Page.reload', {}, o),
    waitForURL: (match: UrlMatcher, o: Data = {}) =>
      until(async () => {
        const { url } = await cmd('info');
        return matchesUrl(url, match) ? url : null;
      }, o),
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
      }, o),
    waitForFunction: (fn: Function | string, arg?: any, o: Data = {}) =>
      until(() => evaluate(fn, arg, { userGesture: false }), o),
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
      let targetId = id;
      try {
        const resolved = await send('Runtime.callFunctionOn', {
          objectId: id,
          functionDeclaration: String(function (this: HTMLElement) {
            if (this instanceof HTMLInputElement && this.type === 'file') return this;
            if (this instanceof HTMLLabelElement) {
              if (this.control instanceof HTMLInputElement && this.control.type === 'file') {
                return this.control;
              }
              const forId = this.getAttribute('for');
              if (forId) {
                const byId = document.getElementById(forId);
                if (byId instanceof HTMLInputElement && byId.type === 'file') return byId;
              }
            }
            const nested = this.querySelectorAll('input[type="file"]');
            if (nested.length === 1) return nested[0];
            return null;
          }),
          returnByValue: false,
        });
        if (!resolved?.result?.objectId) throw Error('Expected a file input');
        targetId = resolved.result.objectId;
        const multiple = await call(wire, targetId, function (this: HTMLInputElement) {
          if (this.type !== 'file') throw Error('Expected a file input');
          return this.multiple;
        });
        const { node } = await send('DOM.describeNode', { objectId: targetId });
        return await setFiles(node.backendNodeId, paths, multiple);
      } finally {
        if (targetId !== id) void release(wire, targetId);
        void release(wire, id);
      }
    },
    waitForFileChooser: (o?: Data) => waitForEvent('filechooser', o),
    close: () => cmd('close'),
    acceptDialog: async (promptText?: string) => {
      pendingDialog = null;
      try {
        await cmd('answer', { accept: true, promptText });
        return true;
      } catch (err: any) {
        if (/MOVE_OPERATION_FAILED/.test(String(err?.message || err))) return false;
        throw err;
      }
    },
    dismissDialog: async () => {
      pendingDialog = null;
      try {
        await cmd('answer', { accept: false });
        return true;
      } catch (err: any) {
        if (/MOVE_OPERATION_FAILED/.test(String(err?.message || err))) return false;
        throw err;
      }
    },
    mouse,
    keyboard,
    evaluate,
    async fetch(url: string, opts: Data = {}) {
      const { saveAs, timeout, signal, ...init } = opts;
      if (signal?.aborted) {
        throw Object.assign(new Error('page.fetch aborted before dispatch'), {
          code: 'MOVE_ABORTED',
          dispatched: false,
        });
      }
      const timeoutMs =
        typeof timeout === 'number' && timeout > 0 && Number.isFinite(timeout) ? timeout : 0;
      const fetchKey = '__moveFetch_' + ++fetchSeq;
      const cdpAbort = new AbortController();
      let fallbackTimer: any = null;
      const onExternalAbort = () => {
        // Propagate external AbortSignal straight into the webpage's AbortController
        // so the underlying browser HTTP request is truly cancelled at the network layer.
        // Also set a tombstone flag in case abort fires before the in-page IIFE starts.
        void send(
          'Runtime.evaluate',
          {
            expression: `(function(){var k=${JSON.stringify(fetchKey)};window[k+'_aborted']=true;var c=window[k];if(c)c.abort();})()`,
            returnByValue: true,
            userGesture: false,
          },
          { timeout: 3000 },
        ).catch(() => {});
        fallbackTimer = setTimeout(() => cdpAbort.abort(), 1500);
      };
      if (signal) signal.addEventListener('abort', onExternalAbort, { once: true });
      let response: Data;
      try {
        response = await evaluate(
          async ({ url, init, timeoutMs, fetchKey }: Data) => {
            const controller = new AbortController();
            (window as any)[fetchKey] = controller;
            if ((window as any)[fetchKey + '_aborted']) {
              controller.abort();
            }
            let timedOut = false;
            let timer: any = null;
            if (timeoutMs > 0) {
              timer = setTimeout(() => {
                timedOut = true;
                controller.abort();
              }, timeoutMs);
            }
            try {
              const r = await window.fetch(url, { ...init, signal: controller.signal });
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
            } catch (err: any) {
              if (err?.name === 'AbortError') {
                throw new Error(
                  timedOut
                    ? `MOVE_FETCH_TIMEOUT: request aborted after ${timeoutMs}ms`
                    : 'MOVE_FETCH_ABORTED: request aborted by signal',
                );
              }
              throw err;
            } finally {
              if (timer !== null) clearTimeout(timer);
              delete (window as any)[fetchKey];
              delete (window as any)[fetchKey + '_aborted'];
            }
          },
          { url, init, timeoutMs, fetchKey },
          {
            timeout: timeoutMs > 0 ? timeoutMs + 5000 : undefined,
            signal: cdpAbort.signal,
          },
        );
      } finally {
        if (fallbackTimer !== null) clearTimeout(fallbackTimer);
        signal?.removeEventListener('abort', onExternalAbort);
      }
      let savedPath: string | undefined;
      if (saveAs) {
        savedPath = saveAs;
        await save(saveAs, response.data);
      }
      const body = env.Buffer.from(response.data, 'base64');
      return {
        ...response,
        body,
        savedPath,
        text: () => body.toString(),
        json: () => JSON.parse(body.toString()),
      };
    },
    cdp: send,
    events: (opts?: { consume?: boolean }) => {
      if (opts?.consume) {
        const delta = history.slice(eventCursor);
        eventCursor = history.length;
        return delta;
      }
      return history.slice();
    },
    consumeEvents: () => {
      const delta = history.slice(eventCursor);
      eventCursor = history.length;
      return delta;
    },
  };
  Object.defineProperty(page, '_ensureNetwork', {
    value: () => network.ensureEnabled(),
    enumerable: false,
  });
  return page;
}
