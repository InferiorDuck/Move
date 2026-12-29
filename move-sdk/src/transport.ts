export type Data = Record<string, any>;
export const env = globalThis as any;
export const native = env.move;
export const delay = (ms: number) => new Promise<void>((resolve) => env.setTimeout(resolve, ms));
export const command = (method: string, params: Data = {}): Promise<any> =>
  native.command({ ...params, method });

export interface WaitOptions {
  timeout?: number;
  pollMs?: number;
  interval?: number;
  signal?: AbortSignal;
}

export async function until<T>(fn: () => Promise<T>, timeoutOrOpts: number | WaitOptions = 30000): Promise<T> {
  const opts = typeof timeoutOrOpts === 'number' ? { timeout: timeoutOrOpts } : (timeoutOrOpts ?? {});
  const timeout = opts.timeout ?? 30000;
  const pollMs = Math.max(10, opts.pollMs ?? opts.interval ?? 50);
  const signal = opts.signal;
  const end = Date.now() + timeout;
  for (;;) {
    if (signal?.aborted) {
      throw Object.assign(new Error('Move wait aborted'), { code: 'MOVE_ABORTED' });
    }
    const value = await fn();
    if (value) return value;
    if (Date.now() >= end) {
      throw Object.assign(new Error('Move wait timed out'), { code: 'MOVE_TIMEOUT' });
    }
    await delay(Math.min(pollMs, Math.max(10, end - Date.now())));
  }
}

export const fs = () => import(String('node:fs/promises'));
export const pathMod = () => import(String('node:path'));

export async function save(filePath: string, data: string | Uint8Array) {
  const io = await fs();
  const p = await pathMod();
  const dir = p.dirname(filePath);
  if (dir && dir !== '.') {
    await io.mkdir(dir, { recursive: true });
  }
  const bytes = typeof data === 'string' ? env.Buffer.from(data, 'base64') : data;
  await io.writeFile(filePath, bytes);
}

interface PendingCdp {
  target: string;
  method: string;
  dispatched: boolean;
  resolve: (value: any) => void;
  reject: (err: Error) => void;
  cleanup: () => void;
}

let sequence = 0;
const pending = new Map<number, PendingCdp>();
const timers = new Set<() => void>();
const listeners = new Set<(e: Data) => void>();

export function pendingCdpCount(): number {
  return pending.size;
}

export function listen(fn: (e: Data) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function waitEvent(
  filter: (e: Data) => boolean,
  timeoutOrOpts: number | { timeout?: number; signal?: AbortSignal } = 30000,
) {
  const opts = typeof timeoutOrOpts === 'number' ? { timeout: timeoutOrOpts } : (timeoutOrOpts ?? {});
  const timeout = opts.timeout ?? 30000;
  const signal = opts.signal;
  let cancel = () => {};
  const promise = new Promise<Data>((resolve, reject) => {
    let settled = false;
    const finish = () => {
      if (settled) return false;
      settled = true;
      cancel();
      return true;
    };
    const off = listen((e) => {
      if (filter(e) && finish()) resolve(e);
    });
    const timer = env.setTimeout(() => {
      if (finish()) reject(Object.assign(new Error('Move event timed out'), { code: 'MOVE_TIMEOUT' }));
    }, timeout);
    const onAbort = () => {
      if (finish()) reject(Object.assign(new Error('Move event aborted'), { code: 'MOVE_ABORTED' }));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    cancel = () => {
      env.clearTimeout(timer);
      off();
      signal?.removeEventListener('abort', onAbort);
      timers.delete(cancel);
    };
    timers.add(cancel);
  });
  return { promise, cancel: () => cancel() };
}

function event(data: Data) {
  for (const fn of [...listeners]) fn(data);
}

function receive(target: string, raw: string) {
  let msg: Data;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  if (msg.id === undefined) return event({ ...msg, source: target, event: msg.method });
  const item = pending.get(msg.id);
  // Ignore late or mismatched responses after timeout/abort/disconnect.
  if (!item || item.target !== target) return;
  pending.delete(msg.id);
  item.cleanup();
  if (msg.error) {
    item.reject(
      Object.assign(new Error(msg.error.message || 'CDP error'), {
        code: 'MOVE_CDP_ERROR',
        cdpCode: msg.error.code,
      }),
    );
  } else {
    item.resolve(msg.result);
  }
}

function rejectTarget(target: string, error: string, code: string) {
  for (const [id, item] of [...pending]) {
    if (item.target !== target) continue;
    pending.delete(id);
    item.cleanup();
    item.reject(Object.assign(new Error(error), { code, dispatched: item.dispatched }));
  }
}

function failed(target: string, error: string) {
  if (error !== 'CDP target closed') return;
  rejectTarget(target, error, 'MOVE_CDP_DISCONNECTED');
  event({ source: target, event: 'close' });
}

export interface CdpOptions {
  timeout?: number;
  signal?: AbortSignal;
}

export function cdp(
  target: string,
  method: string,
  params: Data = {},
  options: CdpOptions = {},
): Promise<any> {
  const timeout = options.timeout ?? 30000;
  const signal = options.signal;
  if (signal?.aborted) {
    return Promise.reject(
      Object.assign(new Error(`CDP ${method} aborted before dispatch`), {
        code: 'MOVE_CDP_ABORTED',
        dispatched: false,
      }),
    );
  }
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    let settled = false;
    let timer: any = null;
    const cleanup = () => {
      if (timer !== null) {
        env.clearTimeout(timer);
        timer = null;
      }
      signal?.removeEventListener('abort', onAbort);
      timers.delete(cleanup);
    };
    const settleReject = (err: Error) => {
      if (settled) return;
      settled = true;
      pending.delete(id);
      cleanup();
      reject(err);
    };
    const onAbort = () => {
      settleReject(
        Object.assign(new Error(`CDP ${method} aborted`), {
          code: 'MOVE_CDP_ABORTED',
          dispatched: entry.dispatched,
        }),
      );
    };
    const entry: PendingCdp = {
      target,
      method,
      dispatched: false,
      resolve: (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      },
      reject: (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      },
      cleanup,
    };
    pending.set(id, entry);
    if (timeout > 0 && Number.isFinite(timeout)) {
      timer = env.setTimeout(() => {
        settleReject(
          Object.assign(new Error(`CDP ${method} timed out after ${timeout}ms`), {
            code: 'MOVE_CDP_TIMEOUT',
            dispatched: entry.dispatched,
          }),
        );
      }, timeout);
      timers.add(cleanup);
    }
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    entry.dispatched = true;
    Promise.resolve(native.sendCDPMessage(target, { id, method, params })).catch((error: any) => {
      const err = error instanceof Error ? error : new Error(String(error));
      if (!('code' in err) || !(err as any).code) {
        (err as any).code = 'MOVE_CDP_SEND_FAILED';
      }
      (err as any).dispatched = false;
      settleReject(err);
    });
  });
}

export function connect() {
  native.onCDPMessage = receive;
  native.onSendCDPMessageError = failed;
  native.onCommandEvent = event;
}

export function disconnect() {
  if (native.onCDPMessage === receive) delete native.onCDPMessage;
  if (native.onSendCDPMessageError === failed) delete native.onSendCDPMessageError;
  if (native.onCommandEvent === event) delete native.onCommandEvent;
  for (const [id, item] of [...pending]) {
    pending.delete(id);
    item.cleanup();
    item.reject(
      Object.assign(new Error('Move SDK disposed'), {
        code: 'MOVE_CDP_DISCONNECTED',
        dispatched: item.dispatched,
      }),
    );
  }
  for (const stop of [...timers]) stop();
  timers.clear();
  listeners.clear();
}
