import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Search } from "lucide-react";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { ProductGrid } from "@/components/storefront/product-grid";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  catalogUnavailable,
  getCategories,
  getProducts,
} from "@/server/services/catalog";
import type { SortOption } from "@/lib/constants";
import { SORT_OPTIONS } from "@/lib/constants";
import { getSettings, settingValue } from "@/server/services/settings";
import { txt } from "@/lib/content";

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
  const settings = await getSettings();
  const T = (key: string, fallback = "") => txt(settings, key, locale, fallback);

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

  const activeCategoryName = categories.find((c) => c.slug === category);
  const heading = activeCategoryName
    ? locale === "ar"
      ? activeCategoryName.name_ar
      : activeCategoryName.name_en
    : t("title");

  return (
    <div>
      <div className="shell pt-10 md:pt-14">
        <div className="mb-7 max-w-2xl">
          <p className="eyebrow mb-2">{t("allProducts")}</p>
          <h1 className="display-xl text-ink text-[2.6rem] uppercase md:text-[3.6rem]">
            {heading}
          </h1>
          <p className="text-muted mt-3 text-[13px] leading-relaxed">{t("subtitle")}</p>

          {/* Make it obvious that search is live, and what it matched. */}
          {q && (
            <p className="text-ink bg-gold-tint mt-4 inline-flex flex-wrap items-center gap-2 px-3 py-2 text-[12px]">
              <Search className="size-3.5 shrink-0" />
              {T(
                "search_results_for",
                locale === "ar" ? "نتايج البحث عن" : "Results for"
              )}{" "}
              <span className="font-bold">“{q}”</span>
              <span className="text-muted">
                — {count}{" "}
                {T(
                  "search_pieces_unit",
                  locale === "ar" ? "قطعة" : count === 1 ? "piece" : "pieces"
                )}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="bg-paper/95 sticky top-[6.25rem] z-30 backdrop-blur md:top-[7rem]">
        <div className="shell">
          <ShopFilters
            categories={categories.map((c) => ({
              slug: c.slug,
              name: locale === "ar" ? c.name_ar : c.name_en,
            }))}
            activeCategory={category}
            total={count}
          />
        </div>
      </div>

      <div className="shell py-8 md:py-10">
        {/* An unreachable database is not the same as "no matches" — say which. */}
        {items.length === 0 && catalogUnavailable() ? (
          <EmptyState
            title={T(
              "empty_unavailable_title",
              locale === "ar"
                ? "مش قادرين نحمّل المنتجات دلوقتي"
                : "We can't load the pieces right now"
            )}
            body={T(
              "empty_unavailable_body",
              locale === "ar"
                ? "في مشكلة مؤقتة عندنا — جرّبي تحدّثي الصفحة بعد شوية."
                : "A temporary problem on our side — refresh in a bit."
            )}
            action={
              <Button asChild variant="outline">
                <Link href="/shop">
                  {T("empty_retry", locale === "ar" ? "إعادة المحاولة" : "Try again")}
                </Link>
              </Button>
            }
          />
        ) : (
          <ProductGrid
            initialProducts={items}
            total={count}
            locale={locale}
            query={query}
          />
        )}
      </div>
    </div>
  );
}
