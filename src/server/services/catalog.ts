import "server-only";
import { cache } from "react";
import { callPublicBackend } from "@/server/integrations/backend";
import { canUseLiveData, markOffline } from "@/server/services/fallback";
import type { Banner, Category, Product, Testimonial } from "@/types/db";
import type { SortOption } from "@/lib/constants";

export function catalogUnavailable() {
  return !canUseLiveData();
}

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!canUseLiveData()) return [];
  try {
    const response = await callPublicBackend("catalog/categories");
    if (!response.ok) return [];
    const payload = await response.json();
    return (payload.items ?? []) as Category[];
  } catch {
    markOffline();
    return [];
  }
});

export const getCategoryBySlug = cache(async (slug: string): Promise<Category | null> => {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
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

export async function getProducts(query: ProductQuery = {}) {
  const params = new URLSearchParams();
  if (query.categorySlug) params.set("category", query.categorySlug);
  if (query.search) params.set("q", query.search);
  if (query.sort) params.set("sort", query.sort);
  if (query.onlyNew) params.set("new", "true");
  if (query.onlyFeatured) params.set("featured", "true");
  if (query.onlyBestSeller) params.set("bestSeller", "true");
  for (const availability of query.availability ?? [])
    params.append("availability", availability);
  params.set("limit", String(query.limit ?? 24));
  params.set("offset", String(query.offset ?? 0));
  if (!canUseLiveData()) return { items: [] as Product[], count: 0 };

  try {
    const response = await callPublicBackend(`catalog/products?${params.toString()}`);
    if (!response.ok) return { items: [] as Product[], count: 0 };
    const payload = await response.json();
    return {
      items: (payload.items ?? []) as Product[],
      count: Number(payload.count ?? 0),
    };
  } catch {
    markOffline();
    return { items: [] as Product[], count: 0 };
  }
}

export const getProductBySlug = cache(async (slug: string) => {
  if (!canUseLiveData()) return null;
  try {
    const response = await callPublicBackend(
      `catalog/product?slug=${encodeURIComponent(slug)}`
    );
    if (!response.ok) return null;
    const payload = await response.json();
    return (payload.item ?? null) as Product | null;
  } catch {
    markOffline();
    return null;
  }
});

export async function getRelatedProducts(product: Product, limit = 4) {
  const all = await getProducts({ categorySlug: product.categories?.slug, limit: 50 });
  return all.items.filter((item) => item.id !== product.id).slice(0, limit);
}

export const getBanners = cache(async (): Promise<Banner[]> => {
  if (!canUseLiveData()) return [];
  try {
    const response = await callPublicBackend("content/banners");
    if (!response.ok) return [];
    const payload = await response.json();
    return (payload.items ?? []) as Banner[];
  } catch {
    markOffline();
    return [];
  }
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (!canUseLiveData()) return [];
  try {
    const response = await callPublicBackend("content/testimonials");
    if (!response.ok) return [];
    const payload = await response.json();
    return (payload.items ?? []) as Testimonial[];
  } catch {
    markOffline();
    return [];
  }
});
