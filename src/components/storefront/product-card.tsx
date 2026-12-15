"use client";

import Image from "next/image";
import { useUiCopy } from "@/components/storefront/ui-copy-provider";
import { useState } from "react";
import { Check, Heart, ShoppingBag } from "lucide-react";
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
        "group flex h-full flex-col overflow-hidden rounded-xl border border-[#E4E9F0] bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(20,36,58,.09)]",
        className
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-[#F6F8FB]">
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 block"
          aria-label={name}
        >
          {primary ? (
            <Image
              src={primary}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              className={cn(
                "object-cover transition duration-300 group-hover:scale-[1.035]",
                soldOut && "opacity-80 saturate-[0.85]"
              )}
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-[#718096]">
              <ShoppingBag className="h-10 w-10" strokeWidth={1.3} />
            </div>
          )}
        </Link>

        {onSale && percentOff > 0 && (
          <span className="absolute end-3 top-3 z-[1] rounded-md bg-[#D64C4C] px-2 py-1 text-xs font-bold text-white">
            {locale === "ar" ? `خصم ${percentOff}%` : `-${percentOff}%`}
          </span>
        )}

        {!onSale && product.is_new_arrival && (
          <span className="absolute end-3 top-3 z-[1] rounded-md bg-[#3157D5] px-2 py-1 text-[10px] font-bold text-white uppercase tracking-wide">
            {ui("badge_new", locale === "ar" ? "جديد" : "New")}
          </span>
        )}

        {soldOut && (
          <span className="absolute inset-x-3 bottom-3 z-[1] rounded-lg bg-[#14243A]/85 px-2 py-1.5 text-center text-[11px] font-semibold text-white">
            {ui("badge_sold_out", locale === "ar" ? "غير متوفر" : "Sold out")}
          </span>
        )}

        <button
          type="button"
          onClick={onFavorite}
          className="absolute start-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
          aria-label={
            isFavorite
              ? locale === "ar"
                ? "إزالة من المفضلة"
                : "Remove from favorites"
              : locale === "ar"
                ? "إضافة للمفضلة"
                : "Add to favorites"
          }
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isFavorite ? "fill-[#D64C4C] text-[#D64C4C]" : "text-[#14243A]"
            )}
          />
        </button>

        <button
          type="button"
          onClick={() => setQuickView(true)}
          className="absolute inset-x-3 bottom-3 z-10 translate-y-2 rounded-lg border border-[#E4E9F0] bg-white/95 py-2 text-center text-[11px] font-semibold text-[#14243A] opacity-0 backdrop-blur transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          {ui("quick_view", locale === "ar" ? "نظرة سريعة" : "Quick view")}
        </button>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-3">
        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-6 text-[#202B3C] transition group-hover:text-[#2447B8]">
            {name}
          </h3>
          <div className="mt-1 flex min-h-7 flex-wrap items-baseline gap-x-2 gap-y-1">
            <span
              className={cn(
                "text-base font-bold tabular-nums",
                onSale ? "text-[#D64C4C]" : "text-[#14243A]"
              )}
            >
              {formatPrice(product.price, locale)}
            </span>
            {onSale && (
              <span className="text-xs text-[#718096] line-through tabular-nums">
                {formatPrice(product.compare_at_price!, locale)}
              </span>
            )}
          </div>
        </Link>

        {(availability.key === "made_to_order" ||
          availability.key === "out_of_stock") && (
          <p className="mt-1 text-[11px] font-medium text-[#718096]">
            {locale === "ar" ? availability.ar : availability.en}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-3 pb-3">
          <button
            type="button"
            onClick={addFromCard}
            disabled={soldOut}
            className={cn(
              "flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
              soldOut
                ? "cursor-not-allowed bg-[#E5EAF1] text-[#98A2B3]"
                : "bg-[#3157D5] text-white hover:bg-[#2447B8] focus-visible:outline-[#3157D5]"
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
                {ui("quick_view_add", locale === "ar" ? "أضف للسلة" : "Add to bag")}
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
