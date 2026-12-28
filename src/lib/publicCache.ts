// Client-side SWR memory cache, request deduplication, SSR bootstrap hydration,
// and same-origin Cloudflare Edge API client with seamless Supabase RPC fallback.

interface CacheEntry {
  data: unknown;
  ts: number;
}

const memCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();
const SESSION_PREFIX = 'pnh_pc:';

let ssrHydrated = false;

function hydrateFromSsr() {
  if (ssrHydrated || typeof document === 'undefined') return;
  ssrHydrated = true;
  try {
    const el = document.getElementById('__pnh_init__');
    if (!el?.textContent) return;
    const payload = JSON.parse(el.textContent) as Record<string, unknown>;
    const now = Date.now();
    for (const [k, v] of Object.entries(payload)) {
      if (v !== undefined) {
        memCache.set(k, { data: v, ts: now });
      }
    }
    el.remove();
  } catch {
    // Ignore malformed SSR init script
  }
}

export function getCachedSync<T>(key: string, maxAgeMs?: number, persistSession = false): T | undefined {
  hydrateFromSsr();
  const entry = memCache.get(key);
  if (entry) {
    if (maxAgeMs === undefined || Date.now() - entry.ts <= maxAgeMs) {
      return entry.data as T;
    }
  }
  if (persistSession && typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(SESSION_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw) as CacheEntry;
        if (parsed && typeof parsed.ts === 'number') {
          memCache.set(key, parsed);
          if (maxAgeMs === undefined || Date.now() - parsed.ts <= maxAgeMs) {
            return parsed.data as T;
          }
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return undefined;
}

export function isCacheFresh(key: string, ttlMs: number): boolean {
  hydrateFromSsr();
  const entry = memCache.get(key);
  return Boolean(entry && Date.now() - entry.ts < ttlMs);
}

export function setCacheValue<T>(key: string, data: T, persistSession = false): void {
  const entry: CacheEntry = { data, ts: Date.now() };
  memCache.set(key, entry);
  if (persistSession && typeof sessionStorage !== 'undefined') {
    try {
      sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(entry));
    } catch {
      // Ignore quota or privacy errors
    }
  }
}

export function invalidatePublicCache(prefix?: string): void {
  if (!prefix) {
    memCache.clear();
    return;
  }
  for (const key of memCache.keys()) {
    if (key.startsWith(prefix)) memCache.delete(key);
  }
  if (typeof sessionStorage !== 'undefined') {
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith(SESSION_PREFIX + prefix)) toRemove.push(k);
      }
      for (const k of toRemove) sessionStorage.removeItem(k);
    } catch {
      // Ignore storage access errors
    }
  }
}

interface FetchPublicOptions {
  key: string;
  apiPath: string;
  rpcName: string;
  rpcArgs?: Record<string, unknown>;
  ttlMs?: number;
  persistSession?: boolean;
  forceRefresh?: boolean;
}

async function fetchEdgeJson<T>(apiPath: string): Promise<{ ok: true; data: T } | { ok: false }> {
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 7000) : null;
    try {
      const res = await fetch(apiPath, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        signal: controller?.signal,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        return { ok: false };
      }
      const data = (await res.json()) as T;
      return { ok: true, data };
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  } catch {
    return { ok: false };
  }
}

export async function fetchPublicCached<T>({
  key,
  apiPath,
  rpcName,
  rpcArgs = {},
  ttlMs = 60_000,
  persistSession = false,
  forceRefresh = false,
}: FetchPublicOptions): Promise<T> {
  hydrateFromSsr();

  if (!forceRefresh) {
    const existing = memCache.get(key);
    if (existing && Date.now() - existing.ts < ttlMs) {
      return existing.data as T;
    }
  }

  const active = inFlight.get(key);
  if (active) return active as Promise<T>;

  const task = (async () => {
    const edge = await fetchEdgeJson<T>(apiPath);
    if (edge.ok) {
      setCacheValue(key, edge.data, persistSession);
      return edge.data;
    }

    // Fallback to direct Supabase RPC (e.g., local vite dev/preview or edge outage)
    const { supabase } = await import('./supabase');
    const { data, error } = await supabase.rpc(rpcName, rpcArgs);
    if (error) throw new Error(error.message);
    setCacheValue(key, data as T, persistSession);
    return data as T;
  })();

  inFlight.set(key, task);
  try {
    return await task;
  } finally {
    inFlight.delete(key);
  }
}
