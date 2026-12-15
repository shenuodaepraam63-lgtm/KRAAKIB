"use client";

import { useEffect, useRef, useState } from "react";
import { useUiCopy } from "@/components/storefront/ui-copy-provider";
import Image from "next/image";
import { X, ArrowRight, MessageCircle, Check } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice, cn } from "@/lib/utils";
import { availabilityOf } from "@/lib/constants";
import { useCartStore } from "@/stores/cart";
import { toCartItem } from "@/lib/cart-item";
import type { Product } from "@/types/db";

/**
 * Lightweight product peek: no navigation, no full page load.
 * Uses a native <dialog> so focus trapping, Escape and the backdrop come from
 * the browser instead of hand-rolled JS.
 */
export function QuickView({
  product,
  locale,
  onClose,
}: {
  product: Product;
  locale: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const isAr = locale === "ar";
  const ui = useUiCopy;
  const name = isAr ? product.name_ar : product.name_en;
  const description = isAr ? product.description_ar : product.description_en;
  const images = product.product_images ?? [];
  const [active, setActive] = useState(0);

  const onSale =
    Boolean(product.compare_at_price) && product.compare_at_price! > product.price;
  const percentOff = onSale
    ? Math.round((1 - product.price / product.compare_at_price!) * 100)
    : 0;
  const availability = availabilityOf(product);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Native dialog does not restore body scroll on all browsers.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Same guard as the product page. Quick View used to add out-of-stock pieces,
  // which then arrived at the shop as an order for something that was gone.
  const unavailable =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable";
  const stockLeft =
    product.availability === "available" ? (product.stock_quantity ?? 0) : null;
  const soldOut = unavailable || stockLeft === 0;

  function handleAdd() {
    if (soldOut) return;
    addItem(toCartItem(product, { quantity: 1 }));
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  /** Buy now: drop the piece in the bag and head straight to the cart. */
  function handleBuyNow() {
    if (soldOut) return;
    addItem(toCartItem(product, { quantity: 1 }));
    onClose();
    router.push("/cart");
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself) closes it.
        if (e.target === ref.current) onClose();
      }}
      className="backdrop:bg-ink/45 m-auto w-[min(56rem,calc(100vw-2rem))] max-w-none bg-transparent p-0 backdrop:backdrop-blur-sm"
    >
      <div className="bg-paper relative grid max-h-[88vh] overflow-y-auto md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label={isAr ? "إغلاق" : "Close"}
          className="bg-paper/90 text-ink hover:bg-ink hover:text-paper absolute end-3 top-3 z-20 inline-flex size-9 items-center justify-center transition"
        >
          <X className="size-4" />
        </button>

        {/* Gallery */}
        <div className="relative">
          <div className="relative aspect-square w-full overflow-hidden bg-[#f1ede4]">
            {images[active]?.url && (
              <Image
                src={images[active].url}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 p-3">
              {images.map((image, i) => (
                <button
                  key={image.id ?? i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`${isAr ? "صورة" : "Image"} ${i + 1}`}
                  className={cn(
                    "relative size-14 overflow-hidden border-2 transition",
                    i === active ? "border-teal-800" : "border-transparent opacity-70"
                  )}
                >
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 md:p-8">
          {onSale && (
            <span className="bg-gold text-paper mb-3 self-start px-2 py-1 text-[9px] font-bold tracking-[0.16em] uppercase">
              {ui("badge_sale_prefix", isAr ? "خصم" : "Sale")} {percentOff}%
            </span>
          )}

          <h2 className="text-ink text-xl leading-snug font-bold md:text-2xl">{name}</h2>

          <div className="mt-2 flex items-baseline gap-2">
            <span className={cn("text-lg font-bold", onSale ? "text-gold" : "text-ink")}>
              {formatPrice(product.price, locale)}
            </span>
            {onSale && (
              <span className="text-muted text-sm line-through">
                {formatPrice(product.compare_at_price!, locale)}
              </span>
            )}
          </div>

          {description && (
            <p className="text-ink-soft mt-4 line-clamp-6 text-[13px] leading-relaxed">
              {description}
            </p>
          )}

          <p className="text-teddy mt-4 text-[10px] tracking-[0.18em] uppercase">
            {isAr ? availability.ar : availability.en}
          </p>

          <div className="mt-auto flex flex-col gap-2 pt-6">
            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              className="bg-ink text-paper hover:text-cream inline-flex h-12 items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {soldOut ? (
                isAr ? (
                  ui("badge_sold_out", isAr ? "غير متوفر" : "Sold out")
                ) : (
                  "Unavailable"
                )
              ) : added ? (
                <>
                  <Check className="size-4" />
                  {ui("quick_view_added", isAr ? "اتضافت للسلة" : "Added")}
                </>
              ) : isAr ? (
                ui("quick_view_add", isAr ? "أضيفي للسلة" : "Add to bag")
              ) : (
                "Add to cart"
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={soldOut}
              className="text-cream inline-flex h-12 items-center justify-center gap-2 bg-teal-900 text-[11px] font-semibold tracking-[0.2em] uppercase transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isAr ? "اشتري الآن" : "Buy now"}
            </button>

            <Link
              href={`/product/${product.slug}`}
              className="border-ink/15 text-ink hover:border-ink inline-flex h-12 items-center justify-center gap-2 border text-[11px] font-semibold tracking-[0.2em] uppercase transition"
            >
              {ui("quick_view_details", isAr ? "التفاصيل الكاملة" : "Full details")}
              <ArrowRight className="size-3.5 rtl:-scale-x-100" />
            </Link>

            <Link
              href="/contact"
              className="text-muted hover:text-ink inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.16em] uppercase transition"
            >
              <MessageCircle className="size-3" />
              {ui("quick_view_ask", isAr ? "اسألي عن القطعة" : "Ask about this piece")}
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
