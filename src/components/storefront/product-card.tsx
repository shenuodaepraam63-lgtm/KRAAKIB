"use client";

import Image from "next/image";
import { useUiCopy } from "@/components/storefront/ui-copy-provider";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart";
import { toCartItem } from "@/lib/cart-item";
import { Link } from "@/i18n/navigation";
import { formatPrice, cn } from "@/lib/utils";
import { availabilityOf } from "@/lib/constants";
import { QuickView } from "@/components/storefront/quick-view";
import type { Product } from "@/types/db";

export function ProductCard({
  product,
  locale,
  priority = false,
  className,
}: {
  product: Product;
  locale: string;
  priority?: boolean;
  className?: string;
}) {
  const [quickView, setQuickView] = useState(false);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const ui = useUiCopy;

  const name = locale === "ar" ? product.name_ar : product.name_en;
  const images = product.product_images ?? [];
  const primary = images[0]?.url ?? "";
  const secondary = images[1]?.url ?? "";
  const availability = availabilityOf(product);
  const onSale =
    Boolean(product.compare_at_price) && product.compare_at_price! > product.price;
  const soldOut =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable" ||
    (product.availability === "available" && (product.stock_quantity ?? 0) <= 0);

  const percentOff = onSale
    ? Math.round((1 - product.price / product.compare_at_price!) * 100)
    : 0;

  function addFromCard() {
    if (soldOut) return;
    addItem(
      toCartItem(product, {
        color: product.colors?.[0] ?? null,
        size: product.sizes?.[0] ?? null,
        quantity: 1,
      })
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article className={cn("group product-card relative", className)}>
      <div className="block">
        <div className="card-media relative aspect-[4/5] overflow-hidden bg-[#f1ede4]">
          <Link href={`/product/${product.slug}`} className="absolute inset-0 z-0">
            {primary && (
              <Image
                src={primary}
                alt={name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                priority={priority}
                className={cn(
                  "primary object-cover",
                  soldOut && "opacity-80 saturate-[0.85]"
                )}
              />
            )}
            {secondary && secondary !== primary && (
              <Image
                src={secondary}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="secondary object-cover"
                aria-hidden
              />
            )}
          </Link>

          {/* corner labels */}
          <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1">
            {onSale && (
              <span className="bg-gold text-paper px-2 py-1 text-[9px] font-bold tracking-[0.16em] uppercase">
                {ui("badge_sale_prefix", locale === "ar" ? "خصم" : "Sale")} {percentOff}%
              </span>
            )}
            {product.is_new_arrival && !onSale && (
              <span className="bg-paper/95 text-ink px-2 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                {ui("badge_new", locale === "ar" ? "جديد" : "New")}
              </span>
            )}
            {soldOut && (
              <span className="bg-paper/95 text-muted px-2 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                {ui("badge_sold_out", locale === "ar" ? "غير متوفر" : "Sold out")}
              </span>
            )}
          </div>

          {/* Quick view — a real button now, not a decorative label. */}
          <button
            type="button"
            onClick={() => setQuickView(true)}
            className="border-ink/10 bg-paper/95 text-ink hover:bg-ink hover:text-paper absolute inset-x-3 bottom-3 z-10 translate-y-2 border py-2.5 text-center text-[10px] font-semibold tracking-[0.2em] uppercase opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
          >
            {ui("quick_view", locale === "ar" ? "نظرة سريعة" : "Quick view")}
          </button>
        </div>

        <div className="pt-3.5">
          <Link href={`/product/${product.slug}`}>
            <h3 className="text-ink truncate text-[15px] leading-snug font-medium transition-colors group-hover:text-teal-800">
              {name}
            </h3>
          </Link>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[13px]">
            <span className={cn("font-bold", onSale ? "text-gold" : "text-ink")}>
              {formatPrice(product.price, locale)}
            </span>
            {onSale && (
              <span className="text-muted text-[11.5px] line-through">
                {formatPrice(product.compare_at_price!, locale)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={addFromCard}
            disabled={soldOut}
            className="border-line text-ink hover:border-ink hover:bg-ink hover:text-paper mt-2 inline-flex min-h-8 w-full items-center justify-center gap-1.5 border px-2 text-[10px] font-semibold tracking-[0.12em] uppercase transition disabled:cursor-not-allowed disabled:opacity-45"
            aria-label={
              added
                ? ui(
                    "quick_view_added",
                    locale === "ar" ? "اتضافت للسلة" : "Added to cart"
                  )
                : ui("quick_view_add", locale === "ar" ? "أضيفي للسلة" : "Add to cart")
            }
          >
            {added ? (
              <Check className="size-3.5" />
            ) : (
              <ShoppingBag className="size-3.5" />
            )}
            {soldOut
              ? ui("badge_sold_out", locale === "ar" ? "غير متوفر" : "Sold out")
              : added
                ? ui("quick_view_added", locale === "ar" ? "اتضافت للسلة" : "Added")
                : ui("quick_view_add", locale === "ar" ? "أضيفي للسلة" : "Add to bag")}
          </button>
          {(availability.key === "made_to_order" ||
            availability.key === "out_of_stock") && (
            <p className="text-teddy mt-1 text-[10px] tracking-[0.16em] uppercase">
              {locale === "ar" ? availability.ar : availability.en}
            </p>
          )}
        </div>
      </div>

      {quickView && (
        <QuickView
          product={product}
          locale={locale}
          onClose={() => setQuickView(false)}
        />
      )}
    </article>
  );
}

export function AllProductsCard({
  locale,
  label,
  title,
  cta,
}: {
  locale: string;
  label: string;
  title: string;
  cta: string;
}) {
  return (
    <Link href="/shop" className="group block">
      <div className="text-ink relative flex aspect-[4/5] flex-col justify-between overflow-hidden bg-[#eadfce] p-5">
        <span className="eyebrow text-ink/70 relative">{label}</span>
        <div className="relative">
          <h3 className="display-md text-ink text-[1.6rem] leading-tight">{title}</h3>
          <span className="border-ink mt-3 inline-flex items-center gap-2 border-b pb-1 text-[10px] font-semibold tracking-[0.2em] uppercase">
            {cta}
          </span>
        </div>
      </div>
    </Link>
  );
}
