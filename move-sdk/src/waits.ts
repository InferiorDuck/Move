import { Data, delay, listen } from './transport';
import { Wire } from './targets';

export type UrlMatcher = string | RegExp | ((url: string) => boolean);

/** Converts a glob pattern supporting **, *, ? into a RegExp. */
export function globToRegExp(pattern: string): RegExp {
  let out = '^';
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === '*') {
      if (pattern[i + 1] === '*') {
        out += '.*';
        i++;
      } else {
        out += '[^/]*';
      }
    } else if (ch === '?') {
      out += '.';
    } else if ('\\^$+?.()|[]{}'.includes(ch)) {
      out += '\\' + ch;
    } else {
      out += ch;
    }
  }
  out += '$';
  return new RegExp(out);
}

export function matchesUrl(url: string, matcher: UrlMatcher): boolean {
  if (typeof matcher === 'function') return !!matcher(url);
  if (matcher instanceof RegExp) return matcher.test(url);
  if (url === matcher) return true;
  if (matcher.includes('*') || matcher.includes('?')) {
    return globToRegExp(matcher).test(url);
  }
  return false;
}

export interface NetworkIdleOptions {
  idleMs?: number;
  timeout?: number;
  maxInflight?: number;
  signal?: AbortSignal;
}

export interface NetworkTracker {
  ensureEnabled(): Promise<void>;
  waitForIdle(opts?: NetworkIdleOptions): Promise<{ quietMs: number; observedRequests: number }>;
  inflightCount(): number;
}

/**
 * Tracks in-flight network requests per targetId so `waitForLoadState('networkidle')`
 * sees requests started both before and after the wait begins, without touching
 * Runtime.enable or leaking anything into the page's JavaScript world.
 */
export function createNetworkTracker(targetId: string, wire: Wire): NetworkTracker {
  const inflight = new Set<string>();
  const ignoredTypes = new Set(['WebSocket', 'EventSource']);
  let observedRequests = 0;
  let lastActivityAt = Date.now();
  let enabledPromise: Promise<void> | null = null;

  listen((e: Data) => {
    if (e.source !== targetId) return;
    const p = e.params;
    const reqId = p?.requestId;
    if (!reqId) return;
    if (e.event === 'Network.requestWillBeSent') {
      if (ignoredTypes.has(p.type)) return;
      if (!p.redirectResponse) observedRequests++;
      inflight.add(reqId);
      lastActivityAt = Date.now();
    } else if (
      e.event === 'Network.loadingFinished' ||
      e.event === 'Network.loadingFailed' ||
      e.event === 'Network.requestServedFromCache'
    ) {
      if (inflight.delete(reqId)) {
        lastActivityAt = Date.now();
      }
    }
  });

  async function ensureEnabled() {
    if (!enabledPromise) {
      enabledPromise = wire.send('Network.enable', {}).then(
        () => {},
        () => {
          enabledPromise = null;
        },
      );
    }
    await enabledPromise;
  }

  async function waitForIdle(opts: NetworkIdleOptions = {}) {
    await ensureEnabled();
    const idleMs = Math.max(0, opts.idleMs ?? 500);
    const timeout = opts.timeout ?? 30000;
    const maxInflight = Math.max(0, opts.maxInflight ?? 0);
    const signal = opts.signal;
    const deadline = Date.now() + timeout;
    let idleStart = Math.max(Date.now(), lastActivityAt);
    if (inflight.size > maxInflight) idleStart = Date.now();

    for (;;) {
      if (signal?.aborted) {
        throw Object.assign(new Error('waitForLoadState(networkidle) aborted'), {
          code: 'MOVE_ABORTED',
        });
      }
      const now = Date.now();
      const info = await wire.cmd('info');
      if (info.loading || inflight.size > maxInflight) {
        idleStart = now;
      } else {
        if (lastActivityAt > idleStart) idleStart = lastActivityAt;
        if (now - idleStart >= idleMs) {
          return { quietMs: now - idleStart, observedRequests };
        }
      }
      if (now >= deadline) {
        throw Object.assign(
          new Error(
            `waitForLoadState(networkidle) timed out after ${timeout}ms (${inflight.size} in-flight)`,
          ),
          { code: 'MOVE_TIMEOUT', inflight: inflight.size },
        );
      }
      const remainingIdle = Math.max(20, idleMs - (now - idleStart));
      await delay(Math.min(50, remainingIdle, Math.max(10, deadline - now)));
    }
  }

  return {
    ensureEnabled,
    waitForIdle,
    inflightCount: () => inflight.size,
  };
}
