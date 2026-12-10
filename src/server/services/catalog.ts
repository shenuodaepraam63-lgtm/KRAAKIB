import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/server/integrations/supabase/public";
import {
  canUseLiveData,
  liveOrFallback,
  markOffline,
  withTimeout,
} from "@/server/services/fallback";
import {
  fallbackBanners,
  fallbackCategories,
  fallbackProducts,
  fallbackTestimonials,
} from "@/lib/fallback-data";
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

export const getCategories = cache(async (): Promise<Category[]> =>
  liveOrFallback<Category[]>(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Category[];
    },
    fallbackCategories,
    (rows) => rows.length === 0
  )
);

export const getCategoryBySlug = cache(
  async (slug: string): Promise<Category | null> => {
    const categories = await getCategories();
    return categories.find((c) => c.slug === slug) ?? null;
  }
);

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

function applyLocalQuery(query: ProductQuery) {
  const {
    categorySlug,
    search,
    sort = "newest",
    availability,
    onlyNew,
    onlyFeatured,
    onlyBestSeller,
    limit = 24,
    offset = 0,
  } = query;

  let items = [...fallbackProducts];
  if (categorySlug) items = items.filter((p) => p.categories?.slug === categorySlug);
  if (onlyNew) items = items.filter((p) => p.is_new_arrival);
  if (onlyFeatured) items = items.filter((p) => p.is_featured);
  if (onlyBestSeller) items = items.filter((p) => p.is_best_seller);
  if (availability?.length)
    items = items.filter((p) => availability.includes(p.availability));
  if (search) {
    const term = search.toLowerCase();
    items = items.filter((p) =>
      [p.name_ar, p.name_en, p.description_ar, p.description_en]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(term))
    );
  }

  items.sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "featured") return Number(b.is_featured) - Number(a.is_featured);
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return items.map(prepare);
}

export async function getProducts(query: ProductQuery = {}) {
  const { limit = 24, offset = 0 } = query;
  if (!canUseLiveData()) {
    const all = applyLocalQuery({ ...query, limit: 999, offset: 0 });
    return { items: all.slice(offset, offset + limit), count: all.length };
  }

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
      const term = query.search.replace(/[%,()*]/g, " ").trim();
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
    if (error || !data) {
      const all = applyLocalQuery({ ...query, limit: 999, offset: 0 });
      return { items: all.slice(offset, offset + limit), count: all.length };
    }
    const items = (data as unknown as Product[]).map(prepare);
    return { items, count: count ?? items.length };
  } catch {
    markOffline();
    const all = applyLocalQuery({ ...query, limit: 999, offset: 0 });
    return { items: all.slice(offset, offset + limit), count: all.length };
  }
}

export const getProductBySlug = cache(async (slug: string) => {
  if (!canUseLiveData()) {
    const local = fallbackProducts.find((p) => p.slug === slug);
    return local ? prepare({ ...local }) : null;
  }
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
    if (error || !data) {
      const local = fallbackProducts.find((p) => p.slug === slug);
      return local ? prepare({ ...local }) : null;
    }
    return prepare(data as unknown as Product);
  } catch {
    markOffline();
    const local = fallbackProducts.find((p) => p.slug === slug);
    return local ? prepare({ ...local }) : null;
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
  liveOrFallback<Banner[]>(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Banner[];
    },
    fallbackBanners,
    (rows) => rows.length === 0
  )
);

export const getTestimonials = cache(async (): Promise<Testimonial[]> =>
  liveOrFallback<Testimonial[]>(
    async () => {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Testimonial[];
    },
    fallbackTestimonials,
    (rows) => rows.length === 0
  )
);
