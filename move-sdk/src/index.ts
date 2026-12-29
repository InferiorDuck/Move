import {
  Data,
  env,
  native,
  connect,
  disconnect,
  cdp,
  command,
  listen,
  until,
  waitEvent,
  pendingCdpCount,
} from './transport';
import { pageFor } from './page';
import { splitChord } from './input';
import { globToRegExp, matchesUrl } from './waits';
import * as matrixModule from './matrix';
const { disposeEnvironmentCommands, ...matrix } = matrixModule;
export type * from './matrix';
export {
  listEnvironments, createIsolatedEnvironment, createRemoteEnvironment, batchCreateEnvironments,
  exportEnvironmentTemplates, importEnvironmentTemplates, openEnvironment, closeEnvironment,
  checkRemoteEnvironment, deleteEnvironment, runMatrix,
} from './matrix';
export { pendingCdpCount, splitChord, globToRegExp, matchesUrl };

const spaces = new Map<number, Data>();
const handles = new Map<string, ReturnType<typeof pageFor>>();
let selected = 0;
function page(d: Data) {
  if (!handles.has(d.targetId)) handles.set(d.targetId, pageFor(d));
  return handles.get(d.targetId)!;
}
export type Page = ReturnType<typeof pageFor>;

// A Promise<Page> enhanced with lazy page-action forwarders so both
// `const p = await space.page('p1')` and `await space.page('p1').goto(url)` work.
export type PageHandle = Promise<Page> & {
  goto: Page['goto'];
  reload: Page['reload'];
  click: Page['click'];
  dblclick: Page['dblclick'];
  hover: Page['hover'];
  fill: Page['fill'];
  selectOption: Page['selectOption'];
  press: Page['press'];
  snapshot: Page['snapshot'];
  screenshot: Page['screenshot'];
  evaluate: Page['evaluate'];
  waitForSelector: Page['waitForSelector'];
  waitForLoadState: Page['waitForLoadState'];
  waitForURL: Page['waitForURL'];
  info: Page['info'];
  url: Page['url'];
  title: Page['title'];
};

function makePageHandle(promise: Promise<Page>): PageHandle {
  const handle = promise as PageHandle;
  const forward = [
    'goto',
    'reload',
    'click',
    'dblclick',
    'hover',
    'fill',
    'selectOption',
    'press',
    'snapshot',
    'screenshot',
    'evaluate',
    'waitForSelector',
    'waitForLoadState',
    'waitForURL',
    'info',
    'url',
    'title',
  ] as const;
  for (const method of forward) {
    (handle as any)[method] = (...args: any[]) =>
      promise.then((p) => (p[method] as (...a: any[]) => any)(...args));
  }
  return handle;
}

export interface TaskSpace {
  readonly spaceId: number;
  readonly name: string;
  readonly ownership: 'agent' | 'user' | 'agentDelegatedToUser';
  page(label: string): PageHandle;
  userPage(): Promise<Page>;
  pages(): Promise<Page[]>;
  tabs(): Promise<Data[]>;
  newPage(url?: string | Data): Promise<Page>;
  waitForControl(options?: { timeout?: number; signal?: AbortSignal }): Promise<TaskSpace>;
  handOff(): Promise<void>;
  finish(options?: { keep?: Array<string | Page> }): Promise<void>;
  cdp(method: string, params?: Data): Promise<any>;
}

function wrap(info: Data, unverified = false): TaskSpace {
  const id = info.id;
  selected = id;
  if (spaces.has(id)) {
    const entry = spaces.get(id)!;
    Object.assign(entry.info, info);
    if (!unverified) entry.unverified = false;
    if (info.ownership === 'agent') entry.finished = false;
    return entry.api;
  }
  const entry: Data = { info, unverified };
  spaces.set(id, entry);
  const cmd = (method: string, params: Data = {}) => command(method, { ...params, spaceId: id });
  async function ensureVerified() {
    if (!entry.unverified) return;
    const status = await cmd('status');
    Object.assign(info, status);
    entry.unverified = false;
  }
  async function tabs() {
    await ensureVerified();
    entry.tabs = await cmd('listTabs');
    return entry.tabs as Data[];
  }
  async function ensureInitialP1(): Promise<Page> {
    if (!entry.creatingP1) {
      entry.creatingP1 = (async () => {
        const latest = await tabs();
        const existing = latest.find((t) => t.label === 'p1');
        if (existing) return page(existing);
        if (latest.length > 0) throw Error('MOVE_WEB_CONTENTS_UNAVAILABLE');
        const created = await cmd('createTab', { url: 'about:blank' });
        const p = page(created);
        await until(async () => {
          const value = await p.info();
          return Boolean(value.url && !value.loading);
        });
        await (p as any)._ensureNetwork?.();
        await tabs();
        return p;
      })().finally(() => {
        entry.creatingP1 = null;
      });
    }
    return entry.creatingP1;
  }
  async function pick(predicate: (p: Data) => boolean, createInitialP1 = false) {
    if (createInitialP1 && entry.creatingP1) {
      return entry.creatingP1;
    }
    const list = await tabs();
    const found = list.find(predicate);
    if (!found && createInitialP1 && list.length === 0) {
      return ensureInitialP1();
    }
    if (!found) throw Error('MOVE_WEB_CONTENTS_UNAVAILABLE');
    return page(found);
  }
  entry.api = {
    spaceId: id,
    get name() {
      return info.name;
    },
    get ownership() {
      return info.ownership;
    },
    page: (label: string) => makePageHandle(pick((p) => p.label === label, label === 'p1')),
    userPage: () => pick((p) => p.user),
    pages: async () => (await tabs()).map(page),
    tabs,
    async newPage(url?: string | Data) {
      await ensureVerified();
      if (info.ownership === 'agentDelegatedToUser') {
        throw Object.assign(new Error('MOVE_TASK_SPACE_USER_IN_CONTROL'), {
          code: 'MOVE_TASK_SPACE_USER_IN_CONTROL',
        });
      }
      const dest = typeof url === 'string' ? url : url?.url;
      const hasRealDest = Boolean(dest && dest !== 'about:blank');
      if (hasRealDest) {
        let parsed: URL;
        try {
          parsed = new URL(dest!);
        } catch {
          throw Object.assign(new Error('MOVE_INVALID_ARGUMENT'), {
            code: 'MOVE_INVALID_ARGUMENT',
          });
        }
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw Object.assign(new Error('MOVE_INVALID_ARGUMENT'), {
            code: 'MOVE_INVALID_ARGUMENT',
          });
        }
      }
      // Create blank tab first and enable passive network tracking BEFORE navigating
      // to dest so page initialization requests are never missed by networkidle.
      const d = await cmd('createTab', { url: 'about:blank' });
      const p = page(d);
      try {
        await until(async () => {
          const value = await p.info();
          return Boolean(value.url && !value.loading);
        });
        await (p as any)._ensureNetwork?.();
        if (hasRealDest) {
          const navOpts = typeof url === 'object' && url ? url : {};
          await p.goto(dest!, navOpts);
        }
      } catch (err) {
        // Reclaim the newly created tab if navigation/init fails while still
        // under agent control so repeated retries never leak orphan tabs.
        const cur = await cmd('status').catch(() => info);
        if (cur?.ownership === 'agent') {
          await p.close().catch(() => {});
          handles.delete(p.targetId);
          await tabs().catch(() => {});
        }
        throw err;
      }
      await tabs();
      return p;
    },
    async waitForControl(o: Data = {}) {
      await ensureVerified();
      const changed = waitEvent(
        (e) => e.spaceId === id && e.event === 'control' && e.ownership === 'agent',
        o,
      );
      try {
        const status = await cmd('status');
        Object.assign(info, status.ownership === 'agent' ? status : await changed.promise);
        return entry.api;
      } finally {
        changed.cancel();
      }
    },
    async handOff() {
      await tabs();
      const updated = await cmd('handOffTaskSpace');
      Object.assign(info, updated);
      if (!info.ownership || info.ownership === 'agent') {
        info.ownership = 'agentDelegatedToUser';
      }
    },
    async finish({ keep = [] }: { keep?: Array<string | Data> } = {}) {
      await ensureVerified();
      if (entry.finished) return;
      if (keep.some((p) => typeof p !== 'string' && p.spaceId !== id))
        throw Error('MOVE_INVALID_ARGUMENT');
      // Always preserve user-opened tabs; only agent-created tabs not in `keep` are closed.
      entry.tabs = await cmd('finish', {
        keep: keep.map((p) => (typeof p === 'string' ? p : p.label)),
      });
      entry.finished = true;
      info.ownership = 'user';
    },
    async cdp(method: string, params?: Data) {
      await tabs();
      return cdp('browser', method, params);
    },
  };
  return entry.api;
}

export const profiles = () => command('listProfiles');
export const listTaskSpaces = () => command('listTaskSpaces');

export async function createTaskSpace(
  name: string,
  profileOrOpts?: string | { profileId?: string },
) {
  let profileId: string | undefined;
  if (arguments.length === 1) {
    profileId = (await profiles()).find((p: Data) => p.isDefault)?.id;
  } else if (typeof profileOrOpts === 'string') {
    profileId = profileOrOpts;
  } else if (profileOrOpts && typeof profileOrOpts === 'object') {
    if ('profileId' in profileOrOpts) {
      profileId = profileOrOpts.profileId;
    } else {
      profileId = (await profiles()).find((p: Data) => p.isDefault)?.id;
    }
  } else {
    profileId = '';
  }
  return wrap(await command('createTaskSpace', { name, profileId }));
}

export const claimTaskSpace = async (spaceId: number, name?: string) =>
  wrap(await command('claimTaskSpace', { spaceId, name }));
export const takeOverTaskSpace = async (spaceId = selected) =>
  wrap(await command('takeOverTaskSpace', { spaceId }));

export function useTaskSpace(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw Object.assign(new Error(`Invalid task space id: ${id}`), {
      code: 'MOVE_INVALID_ARGUMENT',
    });
  }
  const existing = spaces.get(id);
  if (existing && !existing.unverified) {
    return wrap({ id, ...existing.info }, false);
  }
  return wrap({ id }, true);
}

export async function taskSpace(spaceIdOrName: number | string = selected) {
  if (typeof spaceIdOrName === 'string') {
    const all: Data[] = await listTaskSpaces();
    const matches = all.filter((s) => s.name === spaceIdOrName);
    if (matches.length === 0) {
      throw Object.assign(new Error(`Task space not found: ${spaceIdOrName}`), {
        code: 'MOVE_TASK_SPACE_NOT_FOUND',
      });
    }
    if (matches.length > 1) {
      throw Object.assign(new Error(`Ambiguous task space name: ${spaceIdOrName}`), {
        code: 'MOVE_AMBIGUOUS_TASK_SPACE',
      });
    }
    return wrap(await command('status', { spaceId: matches[0].id }));
  }
  return wrap(await command('status', { spaceId: spaceIdOrName }));
}

// Preserve the default task-space API. Matrix operations are named exports
// and are also installed on the embedded CLI's global and move objects.
const api = {
  profiles,
  listTaskSpaces,
  createTaskSpace,
  claimTaskSpace,
  takeOverTaskSpace,
  useTaskSpace,
  taskSpace,
};
export default api;
if (native?.command) {
  connect();
  listen((e) => {
    if (e.event === 'control') {
      const entry = spaces.get(e.spaceId);
      if (entry) Object.assign(entry.info, e);
    }
  });
  Object.assign(env, api, matrix);
  Object.assign(native, matrix);
  // Profile maintenance is a native bridge extension, outside the page action API.
  Object.defineProperties(native, {
    scanChromeProfiles: {
      value: (sourceRoot?: string) => command('scanChromeProfiles', { sourceRoot }),
    },
    importChromeData: {
      value: (options: { sourceRoot?: string; sourceId: string; profileId: string }) =>
        command('importChromeData', options),
    },
  });
  // Keep the low-level bridge usable alongside the public SDK. Its native
  // entry points use the same per-script selection and final status report.
  const dispatch = env.__moveDispatch;
  env.__moveDispatch = async (method: string, ...args: any[]) => {
    if (
      selected &&
      [
        'listTabs',
        'createTab',
        'closeTaskSpace',
        'completeTaskSpace',
        'handOffTaskSpace',
        'setAgentTaskState',
        'animationHighlightMouseToPosition',
      ].includes(method)
    ) {
      await dispatch('useTaskSpace', selected);
    }
    const value = await dispatch(method, ...args);
    if (['createTaskSpace', 'claimTaskSpace', 'takeOverTaskSpace', 'useTaskSpace'].includes(method))
      wrap(value);
    if (['closeTaskSpace', 'completeTaskSpace'].includes(method)) {
      const used = spaces.get(selected);
      if (used) {
        used.finished = true;
        used.tabs = value;
      }
    }
    return value;
  };
  const dispose = native.disposeMoveSdk;
  let done: Promise<void> | undefined;
  async function finalize() {
    try {
      const lines = [];
      for (const [id, entry] of spaces) {
        if (!entry.finished) {
          try {
            Object.assign(entry.info, await command('status', { spaceId: id }));
            entry.unverified = false;
            if (entry.info.ownership === 'agent') await entry.api.tabs();
          } catch {
            if (entry.unverified) continue;
            /* retain last known status if the space was closed */
          }
        }
        const status = entry.finished
          ? 'finished'
          : entry.info.ownership === 'agent'
            ? 'ready'
            : 'user';
        const pages = (entry.tabs ?? []).map(
          (p: Data) =>
            p.label +
            ' ' +
            JSON.stringify(p.title) +
            (p.openedBy ? ' (new from ' + p.openedBy + ')' : '') +
            (p.user ? ' (user)' : ''),
        );
        lines.push(
          id + ' ' + JSON.stringify(entry.info.name ?? '') + ' ' + status + ': ' + pages.join(', '),
        );
      }
      if (lines.length) await command('flushSpaces');
      if (lines.length) console.log('[' + lines.join('; ') + ']');
    } finally {
      env.__moveDispatch = dispatch;
      disposeEnvironmentCommands();
      disconnect();
      handles.clear();
      spaces.clear();
      dispose();
    }
  }
  env.disposeMoveSdk = native.disposeMoveSdk = () => (done ??= finalize());
}
