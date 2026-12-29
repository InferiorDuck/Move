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
} from './transport';
import { pageFor } from './page';
import * as matrixModule from './matrix';
const { disposeEnvironmentCommands, ...matrix } = matrixModule;
export type * from './matrix';
export {
  listEnvironments, createIsolatedEnvironment, createRemoteEnvironment, batchCreateEnvironments,
  exportEnvironmentTemplates, importEnvironmentTemplates, openEnvironment, closeEnvironment,
  checkRemoteEnvironment, deleteEnvironment, runMatrix,
} from './matrix';

const spaces = new Map<number, Data>();
const handles = new Map<string, ReturnType<typeof pageFor>>();
let selected = 0;
function page(d: Data) {
  if (!handles.has(d.targetId)) handles.set(d.targetId, pageFor(d));
  return handles.get(d.targetId)!;
}
export type Page = ReturnType<typeof pageFor>;
export interface TaskSpace {
  readonly spaceId: number;
  readonly name: string;
  readonly ownership: 'agent' | 'user' | 'agentDelegatedToUser';
  page(label: string): Promise<Page>;
  userPage(): Promise<Page>;
  pages(): Promise<Page[]>;
  tabs(): Promise<Data[]>;
  newPage(url?: string | Data): Promise<Page>;
  waitForControl(options?: { timeout?: number }): Promise<TaskSpace>;
  handOff(): Promise<void>;
  finish(options?: { keep?: Array<string | Page> }): Promise<void>;
  cdp(method: string, params?: Data): Promise<any>;
}
function wrap(info: Data): TaskSpace {
  const id = info.id;
  selected = id;
  if (spaces.has(id)) {
    const entry = spaces.get(id)!;
    Object.assign(entry.info, info);
    if (info.ownership === 'agent') entry.finished = false;
    return entry.api;
  }
  const entry: Data = { info };
  spaces.set(id, entry);
  const cmd = (method: string, params: Data = {}) => command(method, { ...params, spaceId: id });
  async function tabs() {
    entry.tabs = await cmd('listTabs');
    return entry.tabs as Data[];
  }
  async function pick(predicate: (p: Data) => boolean) {
    const found = (await tabs()).find(predicate);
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
    page: (label: string) => pick((p) => p.label === label),
    userPage: () => pick((p) => p.user),
    pages: async () => (await tabs()).map(page),
    tabs,
    async newPage(url?: string | Data) {
      const dest = typeof url === 'string' ? url : url?.url;
      const d = await cmd('createTab', { url: dest });
      const p = page(d);
      await until(async () => {
        const value = await p.info();
        return (
          value.url &&
          !value.loading &&
          (!dest || dest === 'about:blank' || value.url !== 'about:blank')
        );
      });
      await tabs();
      return p;
    },
    async waitForControl(o: Data = {}) {
      const changed = waitEvent(
        (e) => e.spaceId === id && e.event === 'control' && e.ownership === 'agent',
        o.timeout,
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
      Object.assign(info, await cmd('handOffTaskSpace'));
    },
    async finish({ keep = [] }: { keep?: Array<string | Data> } = {}) {
      if (keep.some((p) => typeof p !== 'string' && p.spaceId !== id))
        throw Error('MOVE_INVALID_ARGUMENT');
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
export async function createTaskSpace(name: string, profileId?: string) {
  // Legacy one-argument calls use the browser's initial profile. An explicitly
  // supplied missing ID is an error and must never silently select a profile.
  if (arguments.length === 1) profileId = (await profiles()).find((p: Data) => p.isDefault)?.id;
  return wrap(await command('createTaskSpace', { name, profileId }));
}
export const claimTaskSpace = async (spaceId: number, name?: string) =>
  wrap(await command('claimTaskSpace', { spaceId, name }));
export const takeOverTaskSpace = async (spaceId = selected) =>
  wrap(await command('takeOverTaskSpace', { spaceId }));
export function useTaskSpace(id: number) {
  return wrap({ id, ...spaces.get(id)?.info });
}
export async function taskSpace(spaceId = selected) {
  return wrap(await command('status', { spaceId }));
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
            if (entry.info.ownership === 'agent') await entry.api.tabs();
          } catch {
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
