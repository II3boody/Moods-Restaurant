/**
 * Tiny in-memory cache for admin pages.
 *
 * When the dashboard first opens, AdminLayout warms this cache with the
 * first page of every panel, so moving between panels shows data right
 * away instead of a loading spinner each time. Pages still revalidate
 * in the background and replace the cached copy when fresh data lands.
 */

type Entry = { value: unknown; at: number };

const store = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();
const TTL_MS = 60_000;

export function readAdminCache<T>(key: string): T | null {
    const entry = store.get(key);
    if (!entry || Date.now() - entry.at > TTL_MS) return null;
    return entry.value as T;
}

export function writeAdminCache(key: string, value: unknown) {
    store.set(key, { value, at: Date.now() });
}

/** Fetch through the cache, de-duplicating identical in-flight calls. */
export function fetchAdminCached<T>(
    key: string,
    loader: () => Promise<T>,
    force = false
): Promise<T> {
    if (!force) {
        const cached = readAdminCache<T>(key);
        if (cached) return Promise.resolve(cached);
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
