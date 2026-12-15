/**
 * Pure traffic math. No database or `server-only` dependency, so it can be
 * reused anywhere in the application.
 *
 * The rules that make the numbers trustworthy:
 *   - one row per visitor per day -> a reload is not a new person
 *   - bots are excluded from every human figure
 *   - "online" means seen in the last five minutes, not just today
 */

const CAIRO_TZ = "Africa/Cairo";

export interface Aggregate {
  /** Real people who visited (deduplicated by visitor id). */
  visitors: number;
  uniqueVisitors: number;
  pageviews: number;
  sessionsToday: number;
  newToday: number;
  returningToday: number;
  last7: number;
  last30: number;
  online: number;
  bots: number;
  days: { day: string; visitors: number; pageviews: number }[];
  devices: { mobile: number; tablet: number; desktop: number };
  topPages: { path: string; views: number }[];
  sources: { source: string; visitors: number }[];
  locales: { locale: string; visitors: number }[];
}

export const EMPTY_AGGREGATE: Aggregate = {
  visitors: 0,
  uniqueVisitors: 0,
  pageviews: 0,
  sessionsToday: 0,
  newToday: 0,
  returningToday: 0,
  last7: 0,
  last30: 0,
  online: 0,
  bots: 0,
  days: [],
  devices: { mobile: 0, tablet: 0, desktop: 0 },
  topPages: [],
  sources: [],
  locales: [],
};

export interface Row {
  visitor_id: string;
  day: string;
  first_seen_at: string;
  last_seen_at: string;
  pageviews: number;
  last_path: string | null;
  entry_path: string | null;
  locale: string | null;
  device: string | null;
  referrer: string | null;
  is_new_visitor: boolean;
  is_bot: boolean;
}

export function cairoDay(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export const ONLINE_MS = 5 * 60 * 1000;

export function summarize(rows: Row[]): Aggregate {
  const humans = rows.filter((r) => !r.is_bot);
  const today = cairoDay();
  const day7 = cairoDay(-6);
  const day30 = cairoDay(-29);

  const allVisitors = new Set(rows.map((r) => r.visitor_id));
  const humanVisitors = new Set(humans.map((r) => r.visitor_id));

  const perDay = new Map<string, { visitors: Set<string>; pageviews: number }>();
  const pages = new Map<string, number>();
  const sources = new Map<string, Set<string>>();
  const locales = new Map<string, Set<string>>();
  const devices = { mobile: 0, tablet: 0, desktop: 0 };
  const seenDevice = new Set<string>();

  let pageviews = 0;
  let sessionsToday = 0;
  let newToday = 0;
  let returningToday = 0;
  let online = 0;
  const now = Date.now();

  for (const row of humans) {
    pageviews += row.pageviews;
    const bucket = perDay.get(row.day) ?? { visitors: new Set<string>(), pageviews: 0 };
    bucket.visitors.add(row.visitor_id);
    bucket.pageviews += row.pageviews;
    perDay.set(row.day, bucket);

    if (row.last_path) {
      const current = pages.get(row.last_path) ?? 0;
      pages.set(row.last_path, current + row.pageviews);
    }

    if (row.day === today) {
      sessionsToday += 1;
      if (row.is_new_visitor) newToday += 1;
      else returningToday += 1;
      if (now - new Date(row.last_seen_at).getTime() < ONLINE_MS) online += 1;
    }

    const source = row.referrer && row.referrer.length > 0 ? row.referrer : "direct";
    if (!sources.has(source)) sources.set(source, new Set());
    sources.get(source)!.add(row.visitor_id);

    const loc = row.locale ?? "ar";
    if (!locales.has(loc)) locales.set(loc, new Set());
    locales.get(loc)!.add(row.visitor_id);

    if (row.device && !seenDevice.has(row.visitor_id)) {
      seenDevice.add(row.visitor_id);
      if (row.device === "mobile") devices.mobile += 1;
      else if (row.device === "tablet") devices.tablet += 1;
      else devices.desktop += 1;
    }
  }

  const inWindow = (from: string) =>
    new Set(humans.filter((r) => r.day >= from).map((r) => r.visitor_id)).size;

  const days = [...perDay.entries()]
    .map(([day, v]) => ({ day, visitors: v.visitors.size, pageviews: v.pageviews }))
    .sort((a, b) => (a.day < b.day ? 1 : -1))
    .slice(0, 14);

  return {
    visitors: humanVisitors.size,
    uniqueVisitors: humanVisitors.size,
    pageviews,
    sessionsToday,
    newToday,
    returningToday,
    last7: inWindow(day7),
    last30: inWindow(day30),
    online,
    bots: allVisitors.size - humanVisitors.size,
    days,
    devices,
    topPages: [...pages.entries()]
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8),
    sources: [...sources.entries()]
      .map(([source, set]) => ({ source, visitors: set.size }))
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 6),
    locales: [...locales.entries()]
      .map(([locale, set]) => ({ locale, visitors: set.size }))
      .sort((a, b) => b.visitors - a.visitors),
  };
}
