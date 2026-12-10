import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductGrid } from "@/components/storefront/product-grid";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  catalogUnavailable,
  getCategories,
  getCategoryBySlug,
  getProducts,
} from "@/server/services/catalog";
import type { SortOption } from "@/lib/constants";

export const revalidate = 180;

// No build-time slug list: the category list lives in the database, and a build
// machine that cannot reach it would bake in an empty set of collections.
// Pages are rendered on demand and cached by `revalidate` instead.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: locale === "ar" ? category.name_ar : category.name_en,
    description:
      (locale === "ar" ? category.description_ar : category.description_en) ?? undefined,
    openGraph: {
      images: category.image_url
        ? [{ url: category.image_url }]
        : [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }],
    },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    if (!catalogUnavailable()) notFound();
    return (
      <div className="shell py-16 md:py-24">
        <EmptyState
          title={
            locale === "ar"
              ? "مش قادرين نعرض الكولكشن دلوقتي"
              : "We can't show this collection right now"
          }
          body={
            locale === "ar"
              ? "في مشكلة مؤقتة عندنا — جرّبي تحدّثي الصفحة بعد شوية."
              : "A temporary problem on our side — refresh in a bit."
          }
          action={
            <Button asChild variant="outline">
              <Link href="/shop">
                {locale === "ar" ? "رجوع للمتجر" : "Back to the shop"}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const t = await getTranslations({ locale, namespace: "category" });
  const rawSort = typeof sp.sort === "string" ? sp.sort : "newest";
  const availability = Array.isArray(sp.availability)
    ? sp.availability
    : sp.availability
      ? [sp.availability]
      : undefined;

  const [categories, { items, count }] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug: slug,
      sort: rawSort as SortOption,
      availability,
      limit: 12,
    }),
  ]);

  return (
    <div>
      {/* collection hero */}
      <section className="relative">
        <div className="relative h-[46vh] min-h-[320px] w-full overflow-hidden">
          {category.image_url && (
            <Image
              src={category.image_url}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          )}
          <div className="from-ink/60 to-ink/10 absolute inset-0 bg-gradient-to-t" />
        </div>
        <div className="shell absolute inset-0 flex flex-col justify-end pb-8">
          <p className="eyebrow !text-paper/70 mb-2">Karakeeb — Collection</p>
          <h1 className="display-xl text-paper text-[2.5rem] uppercase md:text-[4rem]">
            {locale === "ar" ? category.name_ar : category.name_en}
          </h1>
          <p className="text-paper/80 mt-2 max-w-xl text-[13px] leading-relaxed">
            {locale === "ar" ? category.description_ar : category.description_en}
          </p>
        </div>
      </section>

      <div className="bg-paper/95 sticky top-[6.25rem] z-30 backdrop-blur md:top-[7rem]">
        <div className="shell">
          <ShopFilters
            categories={categories.map((c) => ({
              slug: c.slug,
              name: locale === "ar" ? c.name_ar : c.name_en,
            }))}
            activeCategory={slug}
            total={count}
          />
        </div>
      </div>

      <div className="shell py-8 md:py-10">
        {items.length === 0 ? (
          <p className="border-line text-muted border bg-white px-6 py-16 text-center text-sm">
            {t("noProducts")}
          </p>
        ) : (
          <ProductGrid
            initialProducts={items}
            total={count}
            locale={locale}
            query={{ category: slug }}
            resetHref={`/collections/${slug}`}
          />
        )}
      </div>
    </div>
  );
}
