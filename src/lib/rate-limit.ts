/**
 * In-memory sliding-window rate limiter.
 *
 * Usage:
 *   const limiter = createRateLimiter({ windowMs: 60_000, max: 10 });
 *   // In an API route:
 *   const ip = request.headers.get("x-forwarded-for") ?? "127.0.0.1";
 *   if (!limiter.check(ip)) {
 *     return NextResponse.json({ error: "Too many requests" }, { status: 429 });
 *   }
 */

interface RateLimiterOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Maximum number of requests per window */
  max: number;
}

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, max } = options;
  const buckets = new Map<string, TokenBucket>();

  // Periodically clean stale entries to prevent memory leaks
  const CLEANUP_INTERVAL = Math.max(windowMs * 2, 60_000);
  let lastCleanup = Date.now();

  function cleanup() {
    const now = Date.now();
    if (now - lastCleanup < CLEANUP_INTERVAL) return;
    lastCleanup = now;

    for (const [key, bucket] of buckets) {
      if (now - bucket.lastRefill > windowMs * 2) {
        buckets.delete(key);
      }
    }
  }

  return {
    /**
     * Check if a request from `key` (usually IP) is allowed.
     * Returns `true` if allowed, `false` if rate-limited.
     */
    check(key: string): boolean {
      cleanup();

      const now = Date.now();
      const bucket = buckets.get(key);

      if (!bucket) {
        buckets.set(key, { tokens: max - 1, lastRefill: now });
        return true;
      }

      // Refill tokens based on elapsed time
      const elapsed = now - bucket.lastRefill;
      const refillRate = max / windowMs; // tokens per ms
      const refill = Math.min(max, bucket.tokens + elapsed * refillRate);

      if (refill < 1) {
        // Not enough tokens — deny
        return false;
      }

      bucket.tokens = refill - 1;
      bucket.lastRefill = now;
      return true;
    },

    /** Get remaining requests for a key */
    remaining(key: string): number {
      const bucket = buckets.get(key);
      if (!bucket) return max;
      const elapsed = Date.now() - bucket.lastRefill;
      const refillRate = max / windowMs;
      return Math.min(max, Math.floor(bucket.tokens + elapsed * refillRate));
    },

    /** Reset the limiter for a specific key */
    reset(key: string): void {
      buckets.delete(key);
    },
  };
}

// Pre-configured limiters for common use cases
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 login attempts per 15 min per IP
});

export const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per IP
});

export const seedLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 seed calls per hour
});
