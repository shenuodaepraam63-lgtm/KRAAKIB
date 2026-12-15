// @ts-nocheck
// Public catalogue/config reads, reachable only with the server service JWT.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
const h = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};
const out = (v: unknown, s = 200) =>
  new Response(JSON.stringify(v), { status: s, headers: h });
const select =
  "*,product_images(id,product_id,url,alt_ar,alt_en,sort_order),categories(id,slug,name_ar,name_en)";
const prep = (p: any) => {
  p.product_images = [...(p.product_images ?? [])].sort(
    (a: any, b: any) => a.sort_order - b.sort_order
  );
  return p;
};
const escapeLike = (s: string) =>
  s
    .replace(/[%_\\]/g, "")
    .replace(/[(),*]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
Deno.serve(async (req: Request) => {
  try {
    if (req.method !== "GET") return out({ error: "METHOD_NOT_ALLOWED" }, 405);
    const u = new URL(req.url),
      p = u.pathname;
    if (p.endsWith("/health")) {
      const { error } = await db
        .from("site_settings")
        .select("key", { head: true, count: "exact" })
        .limit(1);
      return error ? out({ ok: false }, 503) : out({ ok: true });
    }
    if (p.endsWith("/catalog/categories")) {
      const { data, error } = await db
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      return error ? out({ items: [] }, 503) : out({ items: data ?? [] });
    }
    if (p.endsWith("/catalog/products")) {
      const limit = Math.min(
          48,
          Math.max(1, Number(u.searchParams.get("limit") ?? 12) || 12)
        ),
        offset = Math.min(
          1000,
          Math.max(0, Number(u.searchParams.get("offset") ?? 0) || 0)
        );
      let q = db
        .from("products")
        .select(select, { count: "exact" })
        .eq("is_active", true);
      const category = u.searchParams.get("category");
      if (category) {
        const { data: c } = await db
          .from("categories")
          .select("id")
          .eq("slug", category)
          .eq("is_active", true)
          .maybeSingle();
        if (!c) return out({ items: [], count: 0 });
        q = q.eq("category_id", c.id);
      }
      if (u.searchParams.get("new") === "true") q = q.eq("is_new_arrival", true);
      if (u.searchParams.get("featured") === "true") q = q.eq("is_featured", true);
      if (u.searchParams.get("bestSeller") === "true") q = q.eq("is_best_seller", true);
      const av = u.searchParams.getAll("availability");
      if (av.length) q = q.in("availability", av);
      const term = escapeLike(u.searchParams.get("q") ?? "");
      if (term)
        q = q.or(
          `name_ar.ilike.%${term}%,name_en.ilike.%${term}%,description_ar.ilike.%${term}%,description_en.ilike.%${term}%`
        );
      const sort = u.searchParams.get("sort");
      if (sort === "price_asc") q = q.order("price");
      else if (sort === "price_desc") q = q.order("price", { ascending: false });
      else if (sort === "featured")
        q = q
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });
      else q = q.order("created_at", { ascending: false });
      const { data, error, count } = await q.range(offset, offset + limit - 1);
      return error
        ? out({ items: [], count: 0 }, 503)
        : out({ items: (data ?? []).map(prep), count: count ?? data?.length ?? 0 });
    }
    if (p.endsWith("/catalog/product")) {
      const slug = u.searchParams.get("slug");
      if (!slug) return out({ error: "INVALID_INPUT" }, 400);
      const { data, error } = await db
        .from("products")
        .select(select)
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();
      return error
        ? out({ error: "UNAVAILABLE" }, 503)
        : out({ item: data ? prep(data) : null });
    }
    if (p.endsWith("/content/settings")) {
      const { data, error } = await db
        .from("site_settings")
        .select("key,value_ar,value_en");
      if (error) return out({ error: "UNAVAILABLE" }, 503);
      const settings: Record<string, { ar: string; en: string }> = {};
      for (const s of data ?? [])
        settings[s.key] = { ar: s.value_ar ?? "", en: s.value_en ?? "" };
      return out({ settings });
    }
    if (p.endsWith("/content/banners")) {
      const { data, error } = await db
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      return error ? out({ items: [] }, 503) : out({ items: data ?? [] });
    }
    if (p.endsWith("/content/testimonials")) {
      const { data, error } = await db
        .from("testimonials")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      return error ? out({ items: [] }, 503) : out({ items: data ?? [] });
    }
    return out({ error: "NOT_FOUND" }, 404);
  } catch (e) {
    console.error("[kraakib-public]", (e as Error)?.message ?? e);
    return out({ error: "SERVER_ERROR" }, 500);
  }
});
