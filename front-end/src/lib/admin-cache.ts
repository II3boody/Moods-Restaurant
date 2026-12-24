/**
 * Lightweight in-memory SWR cache for admin pages.
 *
 * - Fresh (< FRESH_MS): returns cached data immediately with zero network call.
 * - Stale (>= FRESH_MS): returns cached data immediately (no loading flash)
 *   while pages revalidate silently in the background.
 * - Identical in-flight requests are de-duplicated.
 * - Mutations invalidate matching key prefixes so changed data refreshes.
 */

type Entry = { value: unknown; at: number };

const store = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();
const FRESH_MS = 60_000;

export function readAdminCache<T>(key: string): T | null {
    const entry = store.get(key);
    return entry ? (entry.value as T) : null;
}

export function isAdminCacheFresh(key: string): boolean {
    const entry = store.get(key);
    return Boolean(entry && Date.now() - entry.at <= FRESH_MS);
}

export function writeAdminCache(key: string, value: unknown) {
    store.set(key, { value, at: Date.now() });
}

export function invalidateAdminCache(...prefixes: string[]) {
    if (prefixes.length === 0) {
        clearAdminCache();
        return;
    }
    for (const key of [...store.keys()]) {
        if (prefixes.some((prefix) => key.startsWith(prefix))) {
            store.delete(key);
        }
    }
    for (const key of [...inflight.keys()]) {
        if (prefixes.some((prefix) => key.startsWith(prefix))) {
            inflight.delete(key);
        }
    }
}

/**
 * Fetch through the cache, de-duplicating identical in-flight calls.
 * When `force` is true (manual refresh / post-mutation), bypasses freshness
 * and updates the cache with the fresh response.
 */
export function fetchAdminCached<T>(
    key: string,
    loader: () => Promise<T>,
    force = false
): Promise<T> {
    if (!force) {
        if (isAdminCacheFresh(key)) {
            return Promise.resolve(readAdminCache<T>(key) as T);
        }
        const pending = inflight.get(key);
        if (pending) return pending as Promise<T>;
    }
    const task = loader()
        .then((value) => {
            writeAdminCache(key, value);
            return value;
        })
        .finally(() => inflight.delete(key));
    inflight.set(key, task);
    return task;
}

export function clearAdminCache() {
    store.clear();
    inflight.clear();
}
