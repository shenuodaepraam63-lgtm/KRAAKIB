import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MessageCircle, Truck, Clock, Package, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { AddToCartForm } from "@/components/storefront/add-to-cart";
import { FavoriteButton } from "@/components/storefront/favorite-button";
import { ProductCard } from "@/components/storefront/product-card";
import { AutoCarousel } from "@/components/storefront/auto-carousel";
import { WhatsappLink } from "@/components/storefront/whatsapp-link";
import { EmptyState } from "@/components/storefront/empty-state";
import { Button } from "@/components/ui/button";
import {
  catalogUnavailable,
  getProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/server/services/catalog";
import { getSettings, settingValue } from "@/server/services/settings";
import { txt } from "@/lib/content";
import { availabilityOf, PRODUCT_TYPE_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { OG_IMAGE } from "@/lib/seo";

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
    openGraph: {
      title,
      description,
      // Product photos are portrait, so a shared link would get cropped to a
      // thin strip. When there is a photo, offer it at a shape WhatsApp can
      // actually lay out; otherwise the site cover carries the preview.
      images: image
        ? [{ url: image, alt: title }]
        : [{ url: OG_IMAGE, width: 1200, height: 630, type: "image/jpeg" }],
      type: "website",
    },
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
  const settings = await getSettings();
  const product = await getProductBySlug(slug);
  if (!product) {
    // A real "this doesn't exist" is a 404. A database we could not reach is
    // not — 404ing whole catalogue during an outage delists it from search and
    // tells the customer the piece is gone when it is not.
    if (!catalogUnavailable()) notFound();
    return (
      <div className="shell py-16 md:py-24">
        <EmptyState
          title={txt(
            settings,
            "product_unavailable_title",
            locale,
            locale === "ar"
              ? "مش قادرين نعرض القطعة دلوقتي"
              : "We can't show this piece right now"
          )}
          body={txt(
            settings,
            "empty_unavailable_body",
            locale,
            locale === "ar"
              ? "في مشكلة مؤقتة عندنا — جرّبي تحدّثي الصفحة بعد شوية."
              : "A temporary problem on our side — refresh in a bit."
          )}
          action={
            <Button asChild variant="outline">
              <Link href="/shop">
                {txt(
                  settings,
                  "empty_back_to_shop",
                  locale,
                  locale === "ar" ? "رجوع للمتجر" : "Back to the shop"
                )}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const t = await getTranslations({ locale, namespace: "product" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const related = await getRelatedProducts(product);

  const isAr = locale === "ar";
  const availability = availabilityOf(product);
  // product_type is optional in the catalogue; never let a missing value
  // take the whole product page down.
  const productType =
    PRODUCT_TYPE_LABELS[product.product_type] ?? PRODUCT_TYPE_LABELS.ready_made;
  const name = isAr ? product.name_ar : product.name_en;
  const description = isAr ? product.description_ar : product.description_en;
  const customizationNotes = isAr
    ? product.customization_notes_ar
    : product.customization_notes_en;
  const onSale = product.compare_at_price && product.compare_at_price > product.price;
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
    brand: {
      "@type": "Brand",
      name: settingValue(settings, "brand_name", locale) || "Karakeeb",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      // Structured data has to agree with the button: an `available` piece
      // with nothing on the shelf is OutOfStock, not InStock.
      availability:
        availability.key === "available"
          ? "https://schema.org/InStock"
          : availability.key === "out_of_stock"
            ? "https://schema.org/OutOfStock"
            : "https://schema.org/PreOrder",
      url: `${siteUrl}/${locale}/product/${product.slug}`,
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="shell pt-5">
        <nav className="text-muted flex flex-wrap items-center gap-2 text-[10px] tracking-[0.16em] uppercase">
          <Link href="/" className="hover:text-ink">
            {tc("home")}
          </Link>
          <span className="text-line-strong">/</span>
          <Link href="/shop" className="hover:text-ink">
            {tc("shop")}
          </Link>
          {product.categories && (
            <>
              <span className="text-line-strong">/</span>
              <Link
                href={`/collections/${product.categories.slug}`}
                className="hover:text-ink"
              >
                {isAr ? product.categories.name_ar : product.categories.name_en}
              </Link>
            </>
          )}
        </nav>
      </div>

      <div className="shell grid gap-8 py-8 md:py-12 lg:grid-cols-2 lg:gap-16">
        <ProductGallery
          images={(product.product_images ?? []).map((i) => ({ id: i.id, url: i.url }))}
          alt={name}
        />

        <div className="lg:pt-2">
          {product.categories && (
            <Link
              href={`/collections/${product.categories.slug}`}
              className="eyebrow hover:text-ink"
            >
              {isAr ? product.categories.name_ar : product.categories.name_en}
            </Link>
          )}
          <h1 className="display-md text-ink mt-2">{name}</h1>

          <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-2">
            <span className="text-ink text-[26px] leading-none font-extrabold tracking-tight">
              {formatPrice(product.price, locale)}
            </span>
            {onSale && (
              <>
                <span className="text-muted pb-1 text-[13px] line-through">
                  {formatPrice(product.compare_at_price!, locale)}
                </span>
                <span className="text-cream mb-0.5 rounded-full bg-teal-700 px-2.5 py-1 text-[10.5px] font-bold">
                  {txt(settings, "product_sale_label", locale, isAr ? "خصم" : "Sale")}{" "}
                  {Math.round(
                    ((product.compare_at_price! - product.price) /
                      product.compare_at_price!) *
                      100
                  )}
                  %
                </span>
              </>
            )}
            <span
              className={
                availability.key === "available"
                  ? "bg-pink-soft ms-auto mb-0.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-teal-700"
                  : "text-muted bg-paper ring-line ms-auto mb-0.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ring-1"
              }
            >
              <span
                className={
                  availability.key === "available"
                    ? "size-1.5 rounded-full bg-teal-700"
                    : "bg-muted size-1.5 rounded-full"
                }
              />
              {isAr ? availability.ar : availability.en}
            </span>
          </div>

          {description && (
            <p className="text-ink-soft mt-5 text-[13.5px] leading-loose whitespace-pre-line">
              {description}
            </p>
          )}

          <div className="border-line mt-6 border-y py-5">
            <AddToCartForm product={product} locale={locale} />
          </div>

          {customizationNotes && (
            <div className="border-lavender/40 bg-lavender-soft/40 text-ink mt-5 border p-4 text-[12px] leading-relaxed">
              <p className="mb-1 font-semibold tracking-[0.14em] uppercase">
                {t("customization")}
              </p>
              {customizationNotes}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between">
            <FavoriteButton productId={product.id} withLabel />
            <WhatsappLink
              number={whatsapp}
              source="product"
              message={
                txt(
                  settings,
                  "product_whatsapp_message",
                  locale,
                  isAr
                    ? "مرحباً كراكيب! عايزة أسأل عن"
                    : "Hi Karakeeb! I'd like to ask about"
                ) +
                ` ${isAr ? product.name_ar : product.name_en} (${product.id.slice(0, 8)})`
              }
              className="text-ink-soft hover:text-ink inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase transition"
            >
              <MessageCircle className="size-4" strokeWidth={1.5} />
              {t("buyOnWhatsApp")}
            </WhatsappLink>
          </div>

          {/* accordions */}
          <div className="divide-line border-line mt-8 divide-y border-y">
            <Accordion
              title={t("details")}
              icon={<Package className="size-3.5" strokeWidth={1.5} />}
              defaultOpen
            >
              <dl className="text-ink-soft space-y-1.5 text-[12.5px]">
                <Row label={t("category")}>
                  {isAr
                    ? product.categories?.name_ar
                    : (product.categories?.name_en ?? "—")}
                </Row>
                <Row label={t("availability")}>
                  {isAr ? availability.ar : availability.en}
                </Row>
                <Row label="Type">{isAr ? productType.ar : productType.en}</Row>
                {product.production_days && (
                  <Row label={t("productionTime")}>
                    {t("days", { count: product.production_days })}
                  </Row>
                )}
                <Row label={t("sku")}>{product.id.slice(0, 8).toUpperCase()}</Row>
              </dl>
            </Accordion>
            <Accordion
              title={txt(
                settings,
                "product_shipping_title",
                locale,
                isAr ? "الشحن والتوصيل" : "Shipping & delivery"
              )}
              icon={<Truck className="size-3.5" strokeWidth={1.5} />}
            >
              <p className="text-ink-soft text-[12.5px] leading-relaxed">
                {settingValue(settings, "shipping_note", locale)}
              </p>
              <p className="text-muted mt-2 text-[12px]">
                {settingValue(settings, "delivery_estimate", locale)}
              </p>
            </Accordion>
            <Accordion
              title={txt(
                settings,
                "product_payment_title",
                locale,
                isAr ? "الدفع والتأكيد" : "Payment & confirmation"
              )}
              icon={<Clock className="size-3.5" strokeWidth={1.5} />}
            >
              <p className="text-ink-soft text-[12.5px] leading-relaxed">
                {txt(
                  settings,
                  "product_payment_body",
                  locale,
                  isAr
                    ? "الدفع عند الاستلام. الطلب بيتم تأكيده بعد مراجعة رحيل على واتساب، وبعد الاتفاق على تفاصيل الشحن."
                    : "Cash on delivery. Your order is confirmed only after Raheel reviews it on WhatsApp and shipping details are agreed."
                )}
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="shell pb-16 md:pb-24">
          <div className="border-line mb-8 flex items-end justify-between border-b pb-4">
            <h2 className="display-md text-ink uppercase">{t("related")}</h2>
            <Link
              href="/shop"
              className="link-underline text-ink text-[10.5px] font-semibold tracking-[0.2em] uppercase"
            >
              {tc("viewAll")}
            </Link>
          </div>
          <AutoCarousel
            locale={locale}
            label={locale === "ar" ? "منتجات مشابهة" : "Related products"}
          >
            {related.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </AutoCarousel>
        </section>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-line/50 flex justify-between gap-4 border-b pb-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink text-end font-medium">{children}</dd>
    </div>
  );
}

function Accordion({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="group py-4">
      <summary className="text-ink flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold tracking-[0.18em] uppercase">
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
        <ChevronDown
          className="size-4 transition group-open:rotate-180"
          strokeWidth={1.5}
        />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
