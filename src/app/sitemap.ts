import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/server/services/catalog";
import { routing } from "@/i18n/routing";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [{ items: products }, categories] = await Promise.all([
    getProducts({ limit: 200 }),
    getCategories(),
  ]);

  const staticPaths = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/policies",
    "/favorites",
  ];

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

    for (const category of categories) {
      entries.push({
        url: `${base}/${locale}/category/${category.slug}`,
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
