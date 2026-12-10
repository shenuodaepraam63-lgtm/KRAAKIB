import type { MetadataRoute } from "next";
import {
  catalogUnavailable,
  getCategories,
  getProducts,
} from "@/server/services/catalog";
import { routing } from "@/i18n/routing";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [{ items: products }, categories] = await Promise.all([
    getProducts({ limit: 200 }),
    getCategories(),
  ]);

  // An empty catalogue must not drag the products out of the sitemap: that
  // reads to a crawler as "these pages are gone" and they get dropped. When the
  // database is unreachable we publish only the fixed pages and leave the
  // product URLs alone; the next successful build puts them back.
  const offline = catalogUnavailable();

  const staticPaths = ["", "/shop", "/about", "/contact", "/policies", "/favorites"];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, `${base}/${l}${path}`])
          ),
        },
      });
    }

    if (offline) continue;

    for (const category of categories) {
      entries.push({
        url: `${base}/${locale}/collections/${category.slug}`,
        lastModified: new Date(category.updated_at),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }

    for (const product of products) {
      entries.push({
        url: `${base}/${locale}/product/${product.slug}`,
        lastModified: new Date(product.updated_at),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
