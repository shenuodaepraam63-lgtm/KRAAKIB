/**
 * Visit tracking kept entirely on the visitor's device (localStorage).
 *
 * No requests, no cookies, no third-party analytics: a visitor's history never
 * leaves their browser. That also means the admin panel can only ever show
 * *this* device's numbers — which is exactly what was asked for.
 */

export const VISITS_KEY = "kraakib.visits.v1";
/** Per-device identity: random, never sent anywhere, reset by clearing storage. */
export const VISITOR_KEY = "kraakib.visitor";

const MAX_SESSIONS = 500;
/** A gap longer than this starts a new visit session. */
const SESSION_GAP_MS = 30 * 60 * 1000;

export interface VisitSession {
  /** ISO timestamp */
  startedAt: string;
  /** ISO timestamp */
  lastSeenAt: string;
  /** Paths touched during this session, most-recent last. */
  pages: string[];
  referrer: string | null;
  locale: string;
  device: "mobile" | "tablet" | "desktop";
}

export interface VisitStore {
  visitorId: string;
  firstSeenAt: string;
  lastSeenAt: string;
  sessions: VisitSession[];
}

function deviceKind(): VisitSession["device"] {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function read(): VisitStore | null {
  try {
    const raw = window.localStorage.getItem(VISITS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VisitStore;
    if (!parsed?.visitorId || !Array.isArray(parsed.sessions)) return null;
    return parsed;
  } catch {
    // Private mode / disabled storage / corrupt JSON.
    return null;
  }
}

function write(store: VisitStore) {
  try {
    window.localStorage.setItem(VISITS_KEY, JSON.stringify(store));
  } catch {
    // Quota or disabled storage — tracking is best effort, never throws.
  }
}

function nextVisitorId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Records a page view. Safe to call on every route change; it merges into the
 * current session when the visitor was here less than 30 minutes ago.
 */
export function trackVisit(path: string, locale: string): VisitStore {
  const now = new Date();
  const nowIso = now.toISOString();

  let store = read();
  if (!store) {
    store = {
      visitorId: nextVisitorId(),
      firstSeenAt: nowIso,
      lastSeenAt: nowIso,
      sessions: [],
    };
    try {
      window.localStorage.setItem(VISITOR_KEY, store.visitorId);
    } catch {
      // ignore
    }
  }

  const current = store.sessions.at(-1);
  const gap = current ? now.getTime() - new Date(current.lastSeenAt).getTime() : Infinity;

  if (current && gap < SESSION_GAP_MS) {
    current.lastSeenAt = nowIso;
    // Keep the tail bounded; a long session should not grow forever.
    current.pages = [...current.pages, path].slice(-50);
  } else {
    store.sessions.push({
      startedAt: nowIso,
      lastSeenAt: nowIso,
      pages: [path],
      referrer:
        document.referrer && !document.referrer.startsWith(location.origin)
          ? new URL(document.referrer).hostname
          : null,
      locale,
      device: deviceKind(),
    });
    store.sessions = store.sessions.slice(-MAX_SESSIONS);
  }

  store.lastSeenAt = nowIso;
  write(store);
  return store;
}

/** Reads the store without recording anything (used by the admin page). */
export function readVisits(): VisitStore | null {
  return read();
}

export function clearVisits() {
  try {
    window.localStorage.removeItem(VISITS_KEY);
  } catch {
    // ignore
  }
}

/** Human summary for the admin panel. */
export function summarize(store: VisitStore | null) {
  if (!store) {
    return {
      visitorId: null,
      totalVisits: 0,
      daysVisited: 0,
      firstSeenAt: null,
      lastSeenAt: null,
      topPages: [] as { path: string; count: number }[],
      perDay: [] as { day: string; count: number }[],
    };
  }

  const days = new Set<string>();
  const pageCounts = new Map<string, number>();
  const dayCounts = new Map<string, number>();

  for (const session of store.sessions) {
    const day = session.startedAt.slice(0, 10);
    days.add(day);
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
    for (const page of session.pages) {
      pageCounts.set(page, (pageCounts.get(page) ?? 0) + 1);
    }
  }

  const topPages = [...pageCounts.entries()]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const perDay = [...dayCounts.entries()]
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-14);

  return {
    visitorId: store.visitorId,
    totalVisits: store.sessions.length,
    daysVisited: days.size,
    firstSeenAt: store.firstSeenAt,
    lastSeenAt: store.lastSeenAt,
    topPages,
    perDay,
  };
}
