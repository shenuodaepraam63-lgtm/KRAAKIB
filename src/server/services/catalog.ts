import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/server/integrations/supabase/public";
import {
  canUseLiveData,
  liveOrFallback,
  markOffline,
  withTimeout,
} from "@/server/services/fallback";
import { emptyBanners, emptyTestimonials } from "@/lib/fallback-data";
import type { Banner, Category, Product, Testimonial } from "@/types/db";
import type { SortOption } from "@/lib/constants";

const PRODUCT_SELECT = `*,
  product_images ( id, product_id, url, alt_ar, alt_en, sort_order ),
  categories ( id, slug, name_ar, name_en )`;

function prepare(product: Product) {
  product.product_images = [...(product.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  return product;
}

/**
 * The catalogue is read from the database and nowhere else.
 *
 * There is no local product mirror on purpose: a stale price baked into the
 * bundle is a wrong price shown to a customer, and a deleted piece would keep
 * selling. When the database is unreachable these functions return an empty
 * result and `catalogUnavailable` tells the UI to say so honestly.
 */
export function catalogUnavailable() {
  return !canUseLiveData();
}

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!canUseLiveData()) return [];
  try {
    const supabase = createPublicClient();
    const { data, error } = await withTimeout(
      supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      3000
    );
    if (error || !data) return [];
    return data as Category[];
  } catch {
    markOffline();
    return [];
  }
});

/** Active product count per category slug — powers the shelf counts. */
export const getCategoryCounts = cache(async (): Promise<Record<string, number>> => {
  if (!canUseLiveData()) return {};
  try {
    const supabase = createPublicClient();
    const { data, error } = await withTimeout(
      supabase.from("products").select("categories ( slug )").eq("is_active", true),
      3000
    );
    if (error || !data) return {};
    const counts: Record<string, number> = {};
    for (const row of data as unknown as {
      categories: { slug: string } | { slug: string }[] | null;
    }[]) {
      const rel = row.categories;
      const slug = Array.isArray(rel) ? rel[0]?.slug : rel?.slug;
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    }
    return counts;
  } catch {
    markOffline();
    return {};
  }
});

export const getCategoryBySlug = cache(async (slug: string): Promise<Category | null> => {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
});

export interface ProductQuery {
  categorySlug?: string;
  search?: string;
  sort?: SortOption;
  availability?: string[];
  onlyNew?: boolean;
  onlyFeatured?: boolean;
  onlyBestSeller?: boolean;
  limit?: number;
  offset?: number;
}

/** Escapes the wildcards PostgREST treats specially inside an ilike pattern. */
function escapeLike(term: string) {
  return term
    .replace(/[%_\\]/g, "")
    .replace(/[(),*]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function getProducts(query: ProductQuery = {}) {
  const { limit = 24, offset = 0 } = query;
  if (!canUseLiveData()) return { items: [] as Product[], count: 0 };

  try {
    const supabase = createPublicClient();
    let builder = supabase
      .from("products")
      .select(PRODUCT_SELECT, { count: "exact" })
      .eq("is_active", true);

    if (query.categorySlug) {
      const category = await getCategoryBySlug(query.categorySlug);
      if (!category) return { items: [], count: 0 };
      builder = builder.eq("category_id", category.id);
    }
    if (query.onlyNew) builder = builder.eq("is_new_arrival", true);
    if (query.onlyFeatured) builder = builder.eq("is_featured", true);
    if (query.onlyBestSeller) builder = builder.eq("is_best_seller", true);
    if (query.availability?.length)
      builder = builder.in("availability", query.availability);
    if (query.search) {
      const term = escapeLike(query.search);
      if (term) {
        builder = builder.or(
          `name_ar.ilike.%${term}%,name_en.ilike.%${term}%,description_ar.ilike.%${term}%,description_en.ilike.%${term}%`
        );
      }
    }

    switch (query.sort) {
      case "price_asc":
        builder = builder.order("price", { ascending: true });
        break;
      case "price_desc":
        builder = builder.order("price", { ascending: false });
        break;
      case "featured":
        builder = builder
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      default:
        builder = builder.order("created_at", { ascending: false });
    }

    const { data, error, count } = await withTimeout(
      builder.range(offset, offset + limit - 1),
      3000
    );
    if (error || !data) return { items: [], count: 0 };
    const items = (data as unknown as Product[]).map(prepare);
    return { items, count: count ?? items.length };
  } catch {
    markOffline();
    return { items: [], count: 0 };
  }
}

export const getProductBySlug = cache(async (slug: string) => {
  if (!canUseLiveData()) return null;
  try {
    const supabase = createPublicClient();
    const { data, error } = await withTimeout(
      supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle(),
      3000
    );
    if (error || !data) return null;
    return prepare(data as unknown as Product);
  } catch {
    markOffline();
    return null;
  }
});

export async function getRelatedProducts(product: Product, limit = 4) {
  const all = await getProducts({
    categorySlug: product.categories?.slug,
    limit: 50,
  });
  return all.items.filter((p) => p.id !== product.id).slice(0, limit);
}

export const getBanners = cache(async (): Promise<Banner[]> =>
  liveOrFallback<Banner[]>(async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order");
    if (error) throw error;
    return (data ?? []) as Banner[];
  }, emptyBanners)
);

export const getTestimonials = cache(async (): Promise<Testimonial[]> =>
  liveOrFallback<Testimonial[]>(async () => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("testimonials")
      // Never select `phone` — it is admin-only and must not reach the client.
      .select(
        "id, name_ar, name_en, message_ar, message_en, rating, is_active, sort_order, status"
      )
      .eq("is_active", true)
      .eq("status", "published")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Testimonial[];
  }, emptyTestimonials)
);
