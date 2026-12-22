export interface RateLimiter {
  /** Records an attempt for `key`. Returns false when the key is over the limit. */
  allow(key: string, now?: number): boolean;
  /** Clears the counter for `key` (e.g. after a successful login). */
  reset(key: string): void;
}

/** Simple in-memory fixed-window limiter (enough for a single-instance MVP). */
export function createRateLimiter(options: { limit: number; windowMs: number }): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    allow(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + options.windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= options.limit;
    },
    reset(key) {
      hits.delete(key);
    },
  };
}
