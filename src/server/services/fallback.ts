import "server-only";
import { getSupabaseEnv } from "@/server/integrations/supabase/env";

/**
 * Circuit breaker for database reads.
 *
 * When Supabase is unreachable (offline preview, network restrictions) we skip
 * further live reads for a short window and serve the local mirror instead,
 * so pages stay fast instead of waiting on every request.
 */
let offlineUntil = 0;
const OFFLINE_WINDOW_MS = process.env.NODE_ENV === "production" ? 30_000 : 20_000;

export function canUseLiveData() {
  try {
    getSupabaseEnv();
  } catch {
    return false;
  }
  return Date.now() >= offlineUntil;
}

export function markOffline() {
  offlineUntil = Date.now() + OFFLINE_WINDOW_MS;
}

export function withTimeout<T>(
  promise: PromiseLike<T>,
  ms = 2500
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => {
        reject(new Error("supabase-timeout"));
      }, ms)
    ),
  ]);
}

/** Wraps a live read: falls back to `fallback` and trips the breaker on error. */
export async function liveOrFallback<T>(
  read: () => Promise<T>,
  fallback: T,
  isEmpty?: (value: T) => boolean
): Promise<T> {
  if (!canUseLiveData()) return fallback;
  try {
    const value = await withTimeout(read());
    if (isEmpty?.(value)) return fallback;
    return value;
  } catch {
    markOffline();
    return fallback;
  }
}
