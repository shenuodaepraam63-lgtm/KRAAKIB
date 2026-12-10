import "server-only";
import { createAdminClient } from "@/server/integrations/supabase/admin";

export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
  categories: number;
  clicks30d: number;
  clicksWeek: { day: string; count: number }[];
  live: boolean;
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const supabase = createAdminClient();
    const [products, categories, clicks] = await Promise.all([
      supabase.from("products").select("is_active, availability"),
      supabase.from("categories").select("id", { count: "exact", head: true }),
      supabase
        .from("whatsapp_clicks")
        .select("created_at")
        .gte(
          "created_at",
          new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
        ),
    ]);

    const rows = products.data ?? [];
    const clickRows = clicks.data ?? [];
    const week: { day: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 3600 * 1000);
      const key = date.toISOString().slice(0, 10);
      week.push({
        day: key,
        count: clickRows.filter((c) => String(c.created_at).slice(0, 10) === key)
          .length,
      });
    }

    return {
      totalProducts: rows.length,
      activeProducts: rows.filter((p) => p.is_active).length,
      outOfStock: rows.filter((p) => p.availability === "out_of_stock").length,
      categories: categories.count ?? 0,
      clicks30d: clickRows.length,
      clicksWeek: week,
      live: true,
    };
  } catch {
    return {
      totalProducts: 0,
      activeProducts: 0,
      outOfStock: 0,
      categories: 0,
      clicks30d: 0,
      clicksWeek: [],
      live: false,
    };
  }
}
