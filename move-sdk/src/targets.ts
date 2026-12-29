import { Data, delay } from './transport';

// Serialized into the page. Keep all dependencies inside the function.
function find(spec: Data) {
  const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
  const text = (el: Element) => normalize((el as HTMLElement).innerText ?? el.textContent ?? '');
  const matches = (el: Element, needle: string, exact: boolean) =>
    exact
      ? text(el) === normalize(needle)
      : text(el).toLowerCase().includes(normalize(needle).toLowerCase());
  const value = spec.value;
  let nodes: Element[] = [];
  if (spec.kind === 'xpath') {
    const result = document.evaluate(value, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE);
    for (let i = 0; i < result.snapshotLength; i++) {
      const n = result.snapshotItem(i);
      if (n instanceof Element) nodes.push(n);
    }
  } else if (spec.kind === 'href') {
    nodes = [...document.querySelectorAll('a[href]')].filter(
      (a) => a.getAttribute('href') === value || (a as HTMLAnchorElement).href === value,
    );
  } else if (spec.kind === 'text') {
    nodes = [...document.querySelectorAll('body *:not(script,style,noscript)')].filter(
      (el) =>
        matches(el, value, spec.exact) &&
        ![...el.children].some((child) => matches(child, value, spec.exact)),
    );
  } else {
    const pattern = /:(has-text|text-is)\(\s*(["'])(.*?)\2\s*\)$/;
    const m = pattern.exec(value);
    nodes = [...document.querySelectorAll(m ? value.slice(0, m.index) || '*' : value)];
    if (m) nodes = nodes.filter((el) => matches(el, m[3], m[1] === 'text-is'));
  }
  return nodes.at(spec.nth ?? 0) ?? null;
}

function measure(this: HTMLElement, scroll: boolean) {
  if (scroll) this.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = this.getBoundingClientRect(),
    s = getComputedStyle(this);
  const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2;
  const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2;
  const hit = document.elementFromPoint(x, y);
  const el = this as HTMLInputElement;
  return {
    connected: this.isConnected,
    visible:
      this.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
      s.visibility === 'visible',
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: Math.ceil(r.width),
    height: Math.ceil(r.height),
    x,
    y,
    inside: x >= 0 && x < innerWidth && y >= 0 && y < innerHeight,
    disabled: this.matches(':disabled') || !!this.closest('[aria-disabled=true]'),
    readonly: !!el.readOnly || this.getAttribute('aria-readonly') === 'true',
    editable:
      this.isContentEditable ||
      this.matches(
        'textarea,input:not([type=checkbox],[type=radio],[type=file],[type=button],[type=submit],[type=hidden])',
      ),
    obscured: !this.contains(hit),
    pointerNone: s.pointerEvents === 'none',
    moving: this.getAnimations().some((a) => a.playState === 'running'),
  };
}

export interface SnapshotRefRecord {
  ref: number;
  backendNodeId: number;
  loaderId: string;
  frameId: string;
  generation: number;
}

export type Wire = {
  worlds: Map<string, { loaderId: string; context: Promise<number> }>;
  refs: Map<number, SnapshotRefRecord>;
  refGeneration: number;
  lastLoaderId: string;
  cmd: (method: string, args?: Data) => Promise<any>;
  send: (method: string, args?: Data, opts?: { timeout?: number; signal?: AbortSignal }) => Promise<any>;
};

export function findFrame(tree: Data, id?: string): Data | undefined {
  if (id === undefined || tree.frame.id === id) return tree.frame;
  for (const child of tree.childFrames ?? []) {
    const frame = findFrame(child, id);
    if (frame) return frame;
  }
}

export async function getMainFrameIdentity(w: Wire): Promise<{ frameId: string; loaderId: string; url: string }> {
  const { frameTree } = await w.send('Page.getFrameTree');
  return {
    frameId: frameTree?.frame?.id ?? '',
    loaderId: frameTree?.frame?.loaderId ?? '',
    url: frameTree?.frame?.url ?? '',
  };
}

export function recordSnapshotRefs(
  w: Wire,
  snapshot: any,
  identity: { frameId: string; loaderId: string },
  merge = false,
) {
  w.refGeneration++;
  w.lastLoaderId = identity.loaderId;
  if (!merge) {
    w.refs.clear();
  }
  const refs = snapshot?.refs;
  if (Array.isArray(refs)) {
    for (const item of refs) {
      const refNum = Number(item?.ref ?? item?.refId ?? item?.id);
      const backendNodeId = Number(item?.backendNodeId ?? item?.backend_node_id ?? item?.backend);
      if (Number.isInteger(refNum) && refNum > 0 && Number.isInteger(backendNodeId) && backendNodeId > 0) {
        w.refs.set(refNum, {
          ref: refNum,
          backendNodeId,
          loaderId: identity.loaderId,
          frameId: identity.frameId,
          generation: w.refGeneration,
        });
      }
    }
  } else if (refs && typeof refs === 'object') {
    for (const [key, item] of Object.entries<any>(refs)) {
      const refNum = Number(key.replace(/^@/, ''));
      const backendNodeId = Number(item?.backendNodeId ?? item?.backend_node_id ?? item?.backend);
      if (Number.isInteger(refNum) && refNum > 0 && Number.isInteger(backendNodeId) && backendNodeId > 0) {
        w.refs.set(refNum, {
          ref: refNum,
          backendNodeId,
          loaderId: identity.loaderId,
          frameId: identity.frameId,
          generation: w.refGeneration,
        });
      }
    }
  }
}

async function createWorld(w: Wire, frameId: string): Promise<number> {
  const { executionContextId } = await w.send('Page.createIsolatedWorld', {
    frameId,
    worldName: 'MoveUtility',
    grantUniveralAccess: false,
  });
  if (!Number.isInteger(executionContextId) || executionContextId <= 0)
    throw new Error('Missing MoveUtility execution context');
  return executionContextId;
}

// Each wire belongs to one target. A renderer swap can reuse numeric context IDs.
export async function evaluateIsolated(w: Wire, params: Data, frameId?: string) {
  for (let attempt = 0; ; attempt++) {
    const { frameTree } = await w.send('Page.getFrameTree');
    const frame = findFrame(frameTree, frameId);
    if (!frame) throw new Error('Unknown frame: ' + frameId);
    const { id, loaderId } = frame;
    let world = w.worlds.get(id);
    if (!world || world.loaderId !== loaderId) {
      world = { loaderId, context: createWorld(w, id) };
      w.worlds.set(id, world);
    }
    try {
      return await w.send('Runtime.evaluate', { ...params, contextId: await world.context });
    } catch (error) {
      if (w.worlds.get(id) === world) w.worlds.delete(id);
      if (attempt || !/Cannot find context|Execution context was destroyed/i.test(String(error)))
        throw error;
    }
  }
}

export async function locate(w: Wire, selector: string) {
  const spec = await w.cmd('resolve', { selector });
  if (spec.error) throw new Error(spec.error);
  let backendNodeId = spec.backendNodeId;
  if (spec.kind === 'ref') {
    const refNum = Number(String(spec.value ?? selector).replace(/^@/, ''));
    const recorded = w.refs.get(refNum);
    if (recorded) {
      const current = await getMainFrameIdentity(w);
      if (recorded.loaderId && current.loaderId && recorded.loaderId !== current.loaderId) {
        throw Object.assign(
          new Error(`Stale ref @${refNum}: document navigated or reloaded since snapshot`),
          { code: 'MOVE_STALE_REF', ref: refNum },
        );
      }
      // If the browser's snapshot map replaced @N with a different backendNodeId,
      // reject rather than clicking the wrong element.
      if (backendNodeId && backendNodeId !== recorded.backendNodeId) {
        throw Object.assign(
          new Error(
            `Stale ref @${refNum}: node changed (${recorded.backendNodeId} -> ${backendNodeId})`,
          ),
          { code: 'MOVE_STALE_REF', ref: refNum },
        );
      }
      backendNodeId = recorded.backendNodeId;
    }
  }
  if (spec.kind === 'role') {
    const { nodes } = await w.send('Accessibility.getFullAXTree');
    const matches = nodes.filter((node: Data) => {
      const name = node.name?.value ?? '';
      return (
        !node.ignored &&
        node.role?.value === spec.value &&
        (!spec.name || (spec.contains ? name.includes(spec.name) : name === spec.name))
      );
    });
    backendNodeId = matches.at(spec.nth ?? 0)?.backendDOMNodeId;
  }
  if (spec.kind === 'role' || spec.kind === 'ref') {
    if (!backendNodeId) return;
    try {
      const resolved = await w.send('DOM.resolveNode', { backendNodeId });
      return resolved?.object?.objectId;
    } catch (err) {
      if (spec.kind === 'ref') {
        throw Object.assign(new Error(`Stale ref ${selector}: node is no longer attached`), {
          code: 'MOVE_STALE_REF',
          cause: err,
        });
      }
      return;
    }
  }
  const { result, exceptionDetails } = await evaluateIsolated(w, {
    expression: '(' + find + ')(' + JSON.stringify(spec) + ')',
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.objectId;
}

export async function call(w: Wire, objectId: string, fn: Function, ...args: any[]) {
  const { result, exceptionDetails } = await w.send('Runtime.callFunctionOn', {
    objectId,
    functionDeclaration: String(fn),
    arguments: args.map((value) => ({ value })),
    returnByValue: true,
    userGesture: true,
  });
  if (exceptionDetails)
    throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}

export const release = (w: Wire, objectId: string) =>
  w.send('Runtime.releaseObject', { objectId }).catch(() => {});

export async function state(w: Wire, selector: string) {
  const id = await locate(w, selector);
  if (!id) return 'detached';
  try {
    const m = await call(w, id, measure, false);
    return m.visible && m.width && m.height ? 'visible' : 'hidden';
  } finally {
    await release(w, id);
  }
}

export async function target(w: Wire, selector: string, action: string, opts: Data = {}) {
  const start = Date.now();
  for (let attempt = 0; ; attempt++) {
    if (opts.signal?.aborted) {
      throw Object.assign(new Error('Target action aborted'), { code: 'MOVE_ABORTED' });
    }
    const id = await locate(w, selector);
    const m = id ? await call(w, id, measure, true) : { connected: false };
    const check = await w.cmd('check', {
      ...m,
      action,
      force: !!opts.force,
      attempt,
      elapsed: Date.now() - start,
      timeout: opts.timeout ?? 30000,
    });
    if (!check.error) return { ...m, id };
    if (id) await release(w, id);
    if (check.delay === undefined)
      throw Object.assign(new Error(check.error), { code: check.error });
    await delay(check.delay);
  }
}
