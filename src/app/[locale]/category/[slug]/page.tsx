import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/storefront/product-grid";
import { getCategories, getCategoryBySlug, getProducts } from "@/server/services/catalog";

export const revalidate = 180;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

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
      (locale === "ar" ? category.description_ar : category.description_en) ??
      undefined,
  };
}

export default async function CategoryPage({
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
  if (!category) notFound();

  const t = await getTranslations({ locale, namespace: "category" });
  const { items, count } = await getProducts({
    categorySlug: slug,
    sort: typeof sp.sort === "string" ? (sp.sort as never) : "newest",
    availability: Array.isArray(sp.availability)
      ? sp.availability
      : sp.availability
        ? [sp.availability]
        : undefined,
    limit: 12,
  });

  return (
    <div>
      <section className="relative overflow-hidden bg-teal-900">
        <div className="absolute inset-0">
          {category.image_url && (
            <Image
              src={category.image_url}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-35"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-teal-900 via-teal-900/70 to-teal-900/40" />
        </div>
        <div className="container-page relative py-14 md:py-20">
          <Link
            href="/shop"
            className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-cream/70 transition hover:text-turquoise"
          >
            <ArrowLeft className="size-3.5 rtl:-scale-x-100" />
            {t("backToShop")}
          </Link>
          <h1 className="text-4xl text-cream sm:text-5xl">
            {locale === "ar" ? category.name_ar : category.name_en}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-cream/75 sm:text-base">
            {locale === "ar" ? category.description_ar : category.description_en}
          </p>
        </div>
      </section>

      <div className="container-page py-10 md:py-14">
        {items.length === 0 ? (
          <div className="rounded-card border border-dashed border-teddy/40 bg-cream/50 p-12 text-center">
            <p className="text-sm text-muted">{t("noProducts")}</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/shop">{t("backToShop")}</Link>
            </Button>
          </div>
        ) : (
          <ProductGrid
            initialProducts={items}
            total={count}
            locale={locale}
            query={{ category: slug }}
            resetHref={`/category/${slug}`}
          />
        )}
      </div>
    </div>
  );
}
