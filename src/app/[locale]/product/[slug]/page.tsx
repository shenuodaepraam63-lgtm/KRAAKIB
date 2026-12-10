import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Star, Clock, Tag, ShieldCheck, Truck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { AddToCartForm } from "@/components/storefront/add-to-cart";
import { FavoriteButton } from "@/components/storefront/favorite-button";
import { ProductCard } from "@/components/storefront/product-card";
import { SectionHeading } from "@/components/storefront/section-heading";
import {
  getProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/server/services/catalog";
import { getSettings, settingValue } from "@/server/services/settings";
import { AVAILABILITY_LABELS, PRODUCT_TYPE_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export const revalidate = 300;

export async function generateStaticParams() {
  const { items } = await getProducts({ limit: 48 });
  return items.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const title = locale === "ar" ? product.name_ar : product.name_en;
  const description =
    (locale === "ar" ? product.description_ar : product.description_en) ?? undefined;
  const image = product.product_images?.[0]?.url;
  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined, type: "website" },
    alternates: {
      canonical: `/${locale}/product/${product.slug}`,
      languages: {
        ar: `/ar/product/${product.slug}`,
        en: `/en/product/${product.slug}`,
      },
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: "product" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const [related, settings] = await Promise.all([
    getRelatedProducts(product),
    getSettings(),
  ]);

  const isAr = locale === "ar";
  const availability = AVAILABILITY_LABELS[product.availability];
  const productType = PRODUCT_TYPE_LABELS[product.product_type];
  const name = isAr ? product.name_ar : product.name_en;
  const description = isAr ? product.description_ar : product.description_en;
  const customizationNotes = isAr
    ? product.customization_notes_ar
    : product.customization_notes_en;
  const discount = product.compare_at_price
    ? product.compare_at_price - product.price
    : 0;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const whatsapp = settingValue(settings, "whatsapp_number", locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: product.product_images?.map((i) =>
      i.url.startsWith("http") ? i.url : `${siteUrl}${i.url}`
    ),
    sku: product.id.slice(0, 8),
    brand: { "@type": "Brand", name: "KRAAKIB" },
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      availability:
        product.availability === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      url: `${siteUrl}/${locale}/product/${product.slug}`,
    },
  };

  return (
    <div className="container-page py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="hover:text-teal-900">{tc("home")}</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-teal-900">{tc("shop")}</Link>
        {product.categories && (
          <>
            <span>/</span>
            <Link
              href={`/category/${product.categories.slug}`}
              className="hover:text-teal-900"
            >
              {isAr ? product.categories.name_ar : product.categories.name_en}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery
          images={(product.product_images ?? []).map((i) => ({ id: i.id, url: i.url }))}
          alt={name}
        />

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cream">{isAr ? productType.ar : productType.en}</Badge>
            <Badge variant={product.availability === "available" ? "success" : "muted"}>
              {isAr ? availability.ar : availability.en}
            </Badge>
            {product.is_new_arrival && (
              <Badge variant="turquoise">{isAr ? "جديد" : "New"}</Badge>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl leading-tight text-teal-900 sm:text-4xl">{name}</h1>
            <FavoriteButton productId={product.id} className="mt-1 shrink-0" />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex gap-0.5" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-teddy text-teddy" />
              ))}
            </div>
            <span className="text-[11px] text-muted">
              {isAr ? "محبوب من عملائنا" : "Loved by our customers"}
            </span>
          </div>

          <div className="flex flex-wrap items-end gap-3 border-y border-line py-4">
            <span className="text-3xl font-bold text-teal-900">
              {formatPrice(product.price, locale)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <>
                <span className="text-base text-muted line-through">
                  {formatPrice(product.compare_at_price, locale)}
                </span>
                <Badge variant="pink">{t("save", { amount: formatPrice(discount, locale) })}</Badge>
              </>
            )}
          </div>

          {description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
              {description}
            </p>
          )}

          {customizationNotes && (
            <div className="rounded-2xl border border-lavender/40 bg-lavender/15 p-4 text-xs leading-relaxed text-teal-900">
              <p className="mb-1 font-bold">{t("customization")}</p>
              {customizationNotes}
            </div>
          )}

          <AddToCartForm product={product} locale={locale} />

          <div className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-xs text-muted">
            {product.production_days && (
              <p className="flex items-center gap-2">
                <Clock className="size-3.5 text-teddy" />
                {t("productionTime")}: {t("days", { count: product.production_days })}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Tag className="size-3.5 text-teddy" />
              {t("sku")}: {product.id.slice(0, 8).toUpperCase()}
            </p>
            <p className="flex items-center gap-2">
              <Truck className="size-3.5 text-teddy" />
              {settingValue(settings, "delivery_estimate", locale)}
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-teddy" />
              {isAr ? "الدفع عند الاستلام متاح" : "Cash on delivery available"}
            </p>
          </div>

          <Button asChild variant="accent" size="lg" className="w-full">
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                isAr
                  ? `مرحباً كراكيب! عايزة أسأل عن ${product.name_ar} (${product.id.slice(0, 8)})`
                  : `Hi KRAAKIB! I'd like to ask about ${product.name_en} (${product.id.slice(0, 8)})`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("buyOnWhatsApp")}
            </a>
          </Button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading title={t("related")} />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
