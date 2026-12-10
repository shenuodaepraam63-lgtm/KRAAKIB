import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { ProductGrid } from "@/components/storefront/product-grid";
import { getCategories, getProducts } from "@/server/services/catalog";
import type { SortOption } from "@/lib/constants";
import { SORT_OPTIONS } from "@/lib/constants";

export const revalidate = 120;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("title"), description: t("subtitle") };
}

function toArray(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "shop" });

  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const rawSort = typeof sp.sort === "string" ? sp.sort : "newest";
  const sort = (SORT_OPTIONS as readonly string[]).includes(rawSort)
    ? (rawSort as SortOption)
    : "newest";
  const availability = toArray(sp.availability).filter(Boolean);

  const [categories, { items, count }] = await Promise.all([
    getCategories(),
    getProducts({ search: q, categorySlug: category, sort, availability, limit: 12 }),
  ]);

  const query: Record<string, string | string[]> = {};
  if (q) query.q = q;
  if (category) query.category = category;
  if (sort !== "newest") query.sort = sort;
  if (availability.length) query.availability = availability;

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl text-teal-900 sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-1">
        <ShopFilters
          categories={categories.map((c) => ({
            slug: c.slug,
            name: locale === "ar" ? c.name_ar : c.name_en,
          }))}
          activeCategory={category}
        />
        <ProductGrid
          initialProducts={items}
          total={count}
          locale={locale}
          query={query}
        />
      </div>
    </div>
  );
}
