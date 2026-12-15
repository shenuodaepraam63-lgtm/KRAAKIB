import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { looksLikeBot } from "@/lib/bot-detect";
import {
  EMPTY_AGGREGATE,
  cairoDay,
  summarize,
  type Aggregate,
  type Row,
} from "@/lib/traffic";

export { looksLikeBot };

/**
 * Smart visitor counting, with no cookies and no stored IP addresses.
 *
 * How it stays honest:
 *   - A visitor is a random id the browser already keeps in localStorage, so a
 *     refresh does not invent a new person.
 *   - Reloads, back-navigation and prefetch do not inflate the number: one row
 *     per visitor per day, with pageviews added on top.
 *   - Bots are recorded but never counted in the headline figures.
 *   - If the database is unreachable we say so instead of showing a confident
 *     zero.
 */

const CAIRO_TZ = "Africa/Cairo";

export interface SessionInput {
  visitorId: string;
  path: string;
  locale?: string;
  device?: string;
  referrer?: string | null;
  pageview?: boolean;
}

export type { Aggregate, Row } from "@/lib/traffic";
export { EMPTY_AGGREGATE, ONLINE_MS, cairoDay, summarize } from "@/lib/traffic";

/** Records one pageview, merging into today's row for that visitor. */
export async function recordVisit(input: SessionInput, userAgent: string | null) {
  if (!canUseLiveData()) return { ok: false as const, reason: "offline" };
  // Crawlers never reach the table: they never buy anything.
  if (looksLikeBot(userAgent)) return { ok: true as const, skipped: true as const };

  const visitorId = input.visitorId?.slice(0, 64);
  if (!visitorId) return { ok: false as const, reason: "no-id" };

  const day = cairoDay();
  const increment = input.pageview === false ? 0 : 1;
  const supabase = createBackendClient();

  try {
    // One atomic statement, so two tabs opening at once cannot create two rows
    // or lose a pageview. New-vs-returning is decided once, on the first row.
    const res = await withTimeout(
      supabase
        .rpc("record_visitor_session", {
          p_visitor_id: visitorId,
          p_day: day,
          p_increment: increment,
          p_path: input.path?.slice(0, 300) ?? null,
          p_locale: input.locale?.slice(0, 8) ?? null,
          p_device: input.device?.slice(0, 12) ?? null,
          p_referrer: input.referrer?.slice(0, 200) ?? null,
        })
        .then((r) => r),
      4000
    );

    const error = (res as unknown as { error: { message: string } | null }).error;
    if (error) {
      console.error("[analytics] record_visitor_session failed:", error.message);
      return { ok: false as const, reason: "failed" };
    }
    return { ok: true as const, skipped: false as const };
  } catch {
    // Analytics must never break a page.
    return { ok: false as const, reason: "failed" };
  }
}

/** Builds the numbers the admin sees. */
export async function getAnalytics(): Promise<{
  aggregate: Aggregate;
  unavailable: boolean;
}> {
  if (!canUseLiveData()) return { aggregate: EMPTY_AGGREGATE, unavailable: true };

  const supabase = createBackendClient();
  const since = cairoDay(-59);

  try {
    const res = await withTimeout(
      supabase
        .from("visitor_sessions")
        .select(
          "visitor_id, day, first_seen_at, last_seen_at, pageviews, last_path, entry_path, locale, device, referrer, is_new_visitor, is_bot"
        )
        .gte("day", since)
        .order("day", { ascending: false })
        .limit(5000)
        .then((r) => r),
      5000
    );

    const payload = res as unknown as {
      data: Row[] | null;
      error: { message: string } | null;
    };
    if (payload.error) return { aggregate: EMPTY_AGGREGATE, unavailable: true };

    return { aggregate: summarize(payload.data ?? []), unavailable: false };
  } catch {
    return { aggregate: EMPTY_AGGREGATE, unavailable: true };
  }
}
