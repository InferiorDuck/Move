import { env, native, type Data } from './transport';

// Wait for the browser's greeting before writing a payload. The browser
// accepts only its own CLI-launched Node utility on this single-use stream.
const channel: string = env.process?.env?.MOVE_ENVIRONMENT_CHANNEL ?? '';
if (channel) delete env.process.env.MOVE_ENVIRONMENT_CHANNEL;
const maxFrame = 8 * 1024 * 1024;
const pending = new Map<number, { resolve: (value: any) => void; reject: (e: Error) => void }>();
let sequence = 0;
let stream: Promise<Data> | undefined;
let disposed = false;

async function connectCommands() {
  const [prefix, greeting] = channel.split(':');
  if (!native?.command || !/^[a-f0-9-]{36}:[a-f0-9-]{36}$/.test(channel))
    throw Error('环境管理仅可在 Move 主浏览器中使用');
  const { createConnection } = await import(String('node:net'));
  const socketPath = env.process.platform === 'darwin'
    ? (await import(String('node:path'))).join(
        ((await import(String('node:os'))).tmpdir() || '/tmp'),
        'me.' + prefix.slice(0, 12) + '.' + env.process.pid + '.sock')
    : '\\\\.\\pipe\\move.env.' + prefix + '.' + env.process.pid;
  return new Promise<Data>((resolve, reject) => {
    const socket = createConnection(socketPath);
    let ready = false, buffer = '';
    const timer = setTimeout(close, 5000);
    function close() {
      clearTimeout(timer);
      socket.destroy();
      const error = Error('环境管理通道已关闭');
      reject(error);
      for (const request of pending.values()) request.reject(error);
      pending.clear();
    }
    socket.setEncoding('utf8');
    socket.on('error', close).once('close', close);
    socket.on('data', (chunk: string) => {
      buffer += chunk;
      let newline;
      while ((newline = buffer.indexOf('\n')) >= 0) {
        if (newline > maxFrame) return close();
        const frame = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        if (!ready) {
          if (frame !== greeting || disposed) return close();
          ready = true;
          clearTimeout(timer);
          resolve(socket);
          continue;
        }
        try {
          const { seq, error, result } = JSON.parse(frame);
          const job = pending.get(seq);
          if (!job) return close();
          pending.delete(seq);
          if (error) job.reject(Error(error));
          else job.resolve(result);
        } catch { return close(); }
      }
      if (buffer.length > maxFrame) close();
    });
  });
}

export function disposeEnvironmentCommands() {
  disposed = true;
  void stream?.then(socket => socket.destroy(), () => {});
}

async function command(method: string, request: Data = {}): Promise<any> {
  if (disposed) throw Error('Move SDK disposed');
  const seq = ++sequence;
  const frame = JSON.stringify({ seq, method, request });
  if (env.Buffer.byteLength(frame) > maxFrame) throw Error('环境管理请求过大');
  const socket = await (stream ??= connectCommands());
  if (disposed || socket.destroyed) throw Error('环境管理通道已关闭');
  return new Promise((resolve, reject) => {
    pending.set(seq, { resolve, reject });
    socket.write(frame + '\n');
  });
}

export interface RemoteSettings {
  endpoint: string;
  authType?: 'none' | 'bearer';
  region?: string;
  notes?: string;
}
export interface PublicRemote extends RemoteSettings {
  displayHost: string;
  hasToken: boolean;
}
interface Appearance {
  name: string;
  cover?: string;
}
interface LocalSettings {
  network?: Data;
  privacy?: Data;
}
export type EnvironmentTemplate = Appearance & (
  | ({ kind: 'profile' | 'isolated' } & LocalSettings)
  | { kind: 'remote'; remote: RemoteSettings }
);
export interface EnvironmentBundle {
  schemaVersion: 1;
  exportedAt?: string;
  environments: EnvironmentTemplate[];
}
type Summary = Appearance & { id: string; running: boolean };
type IsolatedEnvironment = Summary & LocalSettings & { kind: 'isolated'; needsPassword?: boolean };
type RemoteEnvironment = Summary & { kind: 'remote'; remote: PublicRemote };
export type Environment = IsolatedEnvironment | RemoteEnvironment |
  (Summary & LocalSettings & { kind: 'profile' });
export type OpenedEnvironment =
  | { id: string; kind: 'isolated'; pid: number; dir: string; alreadyRunning: boolean }
  | { id: string; kind: 'remote'; remote: PublicRemote };
export interface RemoteCheck {
  id: string;
  ok: boolean;
  statusCode: number;
  latencyMs: number;
  browserVersion: string;
  wsUrl: string;
  error: string;
}

export const listEnvironments = (): Promise<Environment[]> => command('listEnvironments');
export const createIsolatedEnvironment = (
  options: Appearance & LocalSettings,
): Promise<IsolatedEnvironment> => command('createEnvironment', { ...options, kind: 'isolated' });
export const createRemoteEnvironment = (
  options: Appearance & { remote: RemoteSettings & { token?: string } },
): Promise<RemoteEnvironment> => command('createEnvironment', { ...options, kind: 'remote' });
export const batchCreateEnvironments = (
  options: { count: number; namePrefix: string } & LocalSettings,
): Promise<IsolatedEnvironment[]> => command('batchCreateEnvironments', options);
export const exportEnvironmentTemplates = (ids?: readonly string[]): Promise<EnvironmentBundle> =>
  command('exportEnvironmentTemplates', ids === undefined ? {} : { ids });
export const importEnvironmentTemplates = (
  bundle: EnvironmentBundle,
): Promise<(IsolatedEnvironment | RemoteEnvironment)[]> =>
  command('importEnvironmentTemplates', { bundle });
export const openEnvironment = (id: string): Promise<OpenedEnvironment> =>
  command('openEnvironment', { id });
export const closeEnvironment = (id: string): Promise<{ id: string; ok: boolean }> =>
  command('closeEnvironment', { id });
export const checkRemoteEnvironment = (id: string): Promise<RemoteCheck> =>
  command('checkRemoteEnvironment', { id });
export const deleteEnvironment = (id: string): Promise<{ id: string; ok: boolean }> =>
  command('deleteEnvironment', { id });

export type MatrixTarget<P = unknown> = string | { id: string; params?: P };
export interface MatrixOptions {
  concurrency?: number;
  timeoutMs?: number;
  closeOnDone?: boolean;
}
export type MatrixContext<P = unknown> = { params?: P; signal: AbortSignal } & (
  | Extract<OpenedEnvironment, { kind: 'isolated' }>
  | (Extract<OpenedEnvironment, { kind: 'remote' }> & { check: RemoteCheck })
);
export type MatrixResult<T = unknown> = {
  envId: string;
  kind: OpenedEnvironment['kind'] | 'unknown';
  durationMs: number;
} & ({ ok: true; value: T } | { ok: false; error: string });

/** A slot includes startup and teardown. Workers should pass signal to cancellable I/O. */
export async function runMatrix<P, T>(
  targets: readonly MatrixTarget<P>[],
  worker: (context: MatrixContext<P>) => Promise<T> | T,
  { concurrency = 2, timeoutMs = 60000, closeOnDone = true }: MatrixOptions = {},
): Promise<MatrixResult<T>[]> {
  if (!Array.isArray(targets) || typeof worker !== 'function')
    throw new TypeError('runMatrix requires targets and a worker');
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8)
    throw new RangeError('concurrency must be an integer from 1 to 8');
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647)
    throw new RangeError('timeoutMs must be a positive 32-bit integer');
  if (typeof closeOnDone !== 'boolean') throw new TypeError('closeOnDone must be a boolean');

  // Snapshot IDs before launching so callers cannot change the cleanup target mid-run.
  const ids = new Set<string>();
  const jobs = Array.from(targets, (target) => {
    const id = typeof target === 'string' ? target : target?.id;
    if (typeof id !== 'string' || !id.trim()) throw new TypeError('Invalid matrix target ID');
    if (ids.has(id)) throw new Error('Duplicate matrix target ID');
    ids.add(id);
    return { id, params: typeof target === 'string' ? undefined : target.params };
  });
  async function run({ id, params }: { id: string; params?: P }): Promise<MatrixResult<T>> {
    const start = performance.now();
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let kind: MatrixResult<T>['kind'] = id.startsWith('iso-') ? 'isolated' :
      id.startsWith('rem-') ? 'remote' : 'unknown';
    let phase = 'Failed to open environment';
    let close = false;
    let outcome: { ok: true; value: T } | { ok: false; error: string };
    try {
      // Native opens and probes have their own bounded deadlines. Drain them even
      // after cancellation so a late launch is closed before reusing this slot.
      const opened = await openEnvironment(id);
      kind = opened.kind;
      close = closeOnDone && opened.kind === 'isolated' && !opened.alreadyRunning;
      signal.throwIfAborted();
      let context: MatrixContext<P>;
      if (opened.kind === 'remote') {
        phase = 'Remote connection check failed';
        const check = await checkRemoteEnvironment(id);
        signal.throwIfAborted();
        if (!check.ok) throw new Error(phase);
        context = { ...opened, check, params, signal };
      } else {
        context = { ...opened, params, signal };
      }
      phase = 'Matrix worker failed';
      const cancelled = new Promise<never>((_, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
      const value = await Promise.race([worker(context), cancelled]);
      outcome = { ok: true, value };
    } catch {
      // Never copy arbitrary worker exceptions, response bodies or credentials into results.
      outcome = { ok: false, error: signal.aborted ? 'Matrix task timed out' : phase };
    } finally {
      clearTimeout(timer);
    }
    if (close) {
      const closed = await closeEnvironment(id).then((result) => result.ok, () => false);
      if (!closed) {
        const error = (outcome.ok ? '' : outcome.error + '. ') + 'Failed to close environment';
        outcome = { ok: false, error };
      }
    }
    return { envId: id, kind, durationMs: Math.round(performance.now() - start), ...outcome };
  }
  const results: MatrixResult<T>[] = [];
  let next = 0;
  async function slot() {
    while (next < jobs.length) {
      const index = next++;
      results[index] = await run(jobs[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, slot));
  return results;
}
