import "server-only";

/**
 * Sliding-window in-memory rate limiter.
 *
 * Per-instance only: good enough to blunt brute force and accidental floods on
 * a Hobby deployment. Swap the store for Upstash/Redis if the site ever runs
 * multiple long-lived instances.
 */
export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, { count: number; reset: number }>();
const MAX_KEYS = 5_000;

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();

  // Bounded memory: drop the oldest entries when the map grows too large.
  if (buckets.size > MAX_KEYS) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }

  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  entry.count += 1;
  const ok = entry.count <= limit;
  return {
    ok,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSeconds: ok ? 0 : Math.ceil((entry.reset - now) / 1000),
  };
}

/** Best-effort client identity from the proxy headers Vercel sets. */
export function clientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return `${scope}:${ip}`;
}
