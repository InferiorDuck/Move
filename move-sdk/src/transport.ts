export type Data = Record<string, any>;
export const env = globalThis as any;
export const native = env.move;
export const delay = (ms: number) => new Promise<void>((resolve) => env.setTimeout(resolve, ms));
export const command = (method: string, params: Data = {}): Promise<any> =>
  native.command({ ...params, method });
export async function until<T>(fn: () => Promise<T>, timeout = 30000) {
  const end = Date.now() + timeout;
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() >= end) throw new Error('Move wait timed out');
    await delay(50);
  }
}
export const fs = () => import(String('node:fs/promises'));
export async function save(path: string, data: string) {
  await (await fs()).writeFile(path, env.Buffer.from(data, 'base64'));
}
let sequence = 0;
const pending = new Map<number, Data>();
const timers = new Set<() => void>();
const listeners = new Set<(e: Data) => void>();
export function listen(fn: (e: Data) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function waitEvent(filter: (e: Data) => boolean, timeout = 30000) {
  let cancel: () => void;
  const promise = new Promise<Data>((resolve, reject) => {
    const off = listen((e) => {
      if (filter(e)) {
        cancel();
        resolve(e);
      }
    });
    const timer = env.setTimeout(() => {
      cancel();
      reject(new Error('Move event timed out'));
    }, timeout);
    cancel = () => {
      env.clearTimeout(timer);
      off();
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
  const msg = JSON.parse(raw);
  if (msg.id === undefined) return event({ ...msg, source: target, event: msg.method });
  const item = pending.get(msg.id);
  if (item?.target !== target) return;
  pending.delete(msg.id);
  if (msg.error) item.reject(new Error(msg.error.message));
  else item.resolve(msg.result);
}
function failed(target: string, error: string) {
  if (error !== 'CDP target closed') return;
  for (const [id, item] of pending)
    if (item.target === target) {
      pending.delete(id);
      item.reject(new Error(error));
    }
  event({ source: target, event: 'close' });
}
export function cdp(target: string, method: string, params: Data = {}): Promise<any> {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, target });
    native.sendCDPMessage(target, { id, method, params }).catch((error: Error) => {
      pending.delete(id);
      reject(error);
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
  for (const item of pending.values()) item.reject(new Error('Move SDK disposed'));
  for (const cancel of timers) cancel();
  pending.clear();
  listeners.clear();
}
