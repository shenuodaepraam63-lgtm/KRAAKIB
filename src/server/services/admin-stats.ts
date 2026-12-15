import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";

export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
  categories: number;
  clicks30d: number;
  clicksToday: number;
  clicksWeek: { day: string; count: number }[];
  bySource: { source: string; count: number }[];
  /**
   * False when the database could not be read. The UI must say "unavailable"
   * rather than show a confident zero — the same rule as the traffic panel.
   */
  live: boolean;
}

/** Cairo day key, so "today" matches the owner's clock, not UTC. */
function cairoDay(offsetDays = 0) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(Date.now() + offsetDays * 86_400_000));
}

/** Buckets timestamps into Cairo days so nothing lands on the wrong bar. */
function dayKey(iso: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

const EMPTY: AdminStats = {
  totalProducts: 0,
  activeProducts: 0,
  outOfStock: 0,
  categories: 0,
  clicks30d: 0,
  clicksToday: 0,
  clicksWeek: [],
  bySource: [],
  live: false,
};

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const supabase = createBackendClient();
    const [products, categories, clicks] = await Promise.all([
      supabase.from("products").select("is_active, availability"),
      supabase.from("categories").select("id", { count: "exact", head: true }),
      supabase
        .from("whatsapp_clicks")
        .select("created_at, source")
        .gte("created_at", new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()),
    ]);

    // A server error here used to be swallowed into zeros; surface it instead.
    if (products.error || clicks.error) return EMPTY;

    const rows = (products.data ?? []) as { is_active: boolean; availability: string }[];
    const clickRows = (clicks.data ?? []) as {
      created_at: string;
      source: string | null;
    }[];

    const today = cairoDay();
    const week: { day: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const key = cairoDay(-i);
      week.push({
        day: key,
        count: clickRows.filter((c) => dayKey(c.created_at) === key).length,
      });
    }

    const sources = new Map<string, number>();
    for (const row of clickRows) {
      const key = row.source ?? "unknown";
      sources.set(key, (sources.get(key) ?? 0) + 1);
    }

    return {
      totalProducts: rows.length,
      activeProducts: rows.filter((p) => p.is_active).length,
      outOfStock: rows.filter((p) => p.availability === "out_of_stock").length,
      categories: categories.count ?? 0,
      clicks30d: clickRows.length,
      clicksToday: clickRows.filter((c) => dayKey(c.created_at) === today).length,
      clicksWeek: week,
      bySource: [...sources.entries()]
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count),
      live: true,
    };
  } catch {
    return EMPTY;
  }
}
