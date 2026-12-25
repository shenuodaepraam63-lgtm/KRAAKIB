"use client";

import Image from "next/image";
import { useUiCopy } from "@/components/storefront/ui-copy-provider";
import { useState } from "react";
import { Check, Eye, Heart, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart";
import { useFavoritesStore } from "@/stores/favorites";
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
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const isFavorite = useFavoritesStore((s) => s.has(product.id));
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

  function addFromCard(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut) return;
    addItem(
      toCartItem(product, {
        color: product.colors?.[0] ?? null,
        size: product.sizes?.[0] ?? null,
        quantity: 1,
      })
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  function onFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
  }

  return (
    <article
      className={cn(
        "product-card group ring-line flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white p-2 shadow-[0_20px_50px_-40px_rgba(42,15,27,0.5)] ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-[0_34px_70px_-42px_rgba(42,15,27,0.45)]",
        className
      )}
    >
      <div className="card-media bg-cream-50 relative aspect-square overflow-hidden rounded-[1.4rem]">
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 block"
          aria-label={name}
        >
          {primary ? (
            <>
              <Image
                src={primary}
                alt={name}
                fill
                priority={priority}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="primary object-cover"
              />
              {secondary ? (
                <Image
                  src={secondary}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="secondary object-cover"
                />
              ) : null}
            </>
          ) : (
            <div className="text-muted absolute inset-0 grid place-items-center">
              <ShoppingBag className="h-10 w-10" strokeWidth={1.3} />
            </div>
          )}
        </Link>

        {onSale && percentOff > 0 && (
          <span className="absolute start-3 top-3 z-[1] rounded-full bg-teal-700 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_8px_20px_-12px_rgba(194,40,90,0.9)]">
            {locale === "ar" ? `خصم ${percentOff}%` : `-${percentOff}%`}
          </span>
        )}

        {!onSale && product.is_new_arrival && (
          <span className="bg-ink absolute start-3 top-3 z-[1] rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
            {ui("badge_new", locale === "ar" ? "جديد" : "New")}
          </span>
        )}

        <button
          type="button"
          onClick={onFavorite}
          aria-label={locale === "ar" ? "أضيفي للمفضلة" : "Add to favorites"}
          aria-pressed={isFavorite}
          className="text-ink absolute end-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:bg-white"
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isFavorite ? "fill-teal-600 text-teal-600" : "text-ink"
            )}
          />
        </button>

        {soldOut && (
          <span className="bg-ink/85 absolute inset-x-3 bottom-3 z-[1] rounded-full px-2 py-1.5 text-center text-[11px] font-semibold text-white backdrop-blur">
            {ui("badge_sold_out", locale === "ar" ? "غير متوفر" : "Sold out")}
          </span>
        )}

        {!soldOut && (
          <button
            type="button"
            onClick={() => setQuickView(true)}
            className="text-ink absolute inset-x-3 bottom-3 z-10 inline-flex translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white/95 py-2 text-[11px] font-semibold opacity-0 shadow-sm backdrop-blur transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
          >
            <Eye className="size-3.5" strokeWidth={2} />
            {ui("quick_view", locale === "ar" ? "نظرة سريعة" : "Quick view")}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-1.5">
        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="text-ink line-clamp-2 min-h-10 text-[13.5px] leading-6 font-bold transition group-hover:text-teal-700">
            {name}
          </h3>
        </Link>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span
            className={cn(
              "text-[15px] font-extrabold tabular-nums",
              onSale ? "text-teal-700" : "text-ink"
            )}
          >
            {formatPrice(product.price, locale)}
          </span>
          {onSale && (
            <span className="text-muted text-[11.5px] tabular-nums line-through">
              {formatPrice(product.compare_at_price!, locale)}
            </span>
          )}
        </div>

        {(availability.key === "made_to_order" ||
          availability.key === "out_of_stock") && (
          <p className="text-muted mt-1 text-[11px] font-medium">
            {locale === "ar" ? availability.ar : availability.en}
          </p>
        )}

        <div className="mt-auto pt-3 pb-2">
          <button
            type="button"
            onClick={addFromCard}
            disabled={soldOut}
            className={cn(
              "flex min-h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-[12.5px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
              soldOut
                ? "bg-line text-muted cursor-not-allowed"
                : added
                  ? "text-cream bg-teal-900"
                  : "bg-teal-700 text-white hover:bg-teal-800 focus-visible:outline-teal-700"
            )}
            aria-label={
              added
                ? ui(
                    "quick_view_added",
                    locale === "ar" ? "اتضافت للسلة" : "Added to cart"
                  )
                : ui("quick_view_add", locale === "ar" ? "أضيفي للسلة" : "Add to cart")
            }
          >
            {soldOut ? (
              ui("badge_sold_out", locale === "ar" ? "غير متوفر" : "Sold out")
            ) : added ? (
              <>
                <Check className="h-4 w-4" />
                {ui("quick_view_added", locale === "ar" ? "أُضيف للسلة" : "Added")}
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                {locale === "ar" ? "اطلبي الآن" : "Order now"}
              </>
            )}
          </button>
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
