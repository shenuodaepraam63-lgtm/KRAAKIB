"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Minus, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cart";
import { toCartItem } from "@/lib/cart-item";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/db";
import { useUiCopy } from "@/components/storefront/ui-copy-provider";

export function AddToCartForm({ product, locale }: { product: Product; locale: string }) {
  const t = useTranslations("product");
  const ui = useUiCopy;
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string | null>(product.colors?.[0] ?? null);
  const [size, setSize] = useState<string | null>(product.sizes?.[0] ?? null);
  const [justAdded, setJustAdded] = useState(false);

  // Ready-made pieces are limited by what is physically on the shelf; pieces
  // made to order can be requested in any quantity.
  const stockLeft =
    product.availability === "available" ? (product.stock_quantity ?? 0) : null;
  const unavailable =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable" ||
    stockLeft === 0;
  const maxQuantity = stockLeft === null ? 20 : Math.min(20, stockLeft);

  function handleAdd() {
    addItem(toCartItem(product, { color, size, quantity }));
    toast.success(t("added"), {
      description: locale === "ar" ? product.name_ar : product.name_en,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  /** Buy now: the configured piece goes in the bag and the bag is the next
   * stop — delivery details and the order are one short form away. */
  function handleBuyNow() {
    addItem(toCartItem(product, { color, size, quantity }));
    router.push("/cart");
  }

  return (
    <div className="space-y-6">
      {product.colors?.length > 0 && (
        <div>
          <p className="eyebrow mb-2.5">
            {t("color")} — <span className="text-ink">{color}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-pressed={color === c}
                className={cn(
                  "border px-3.5 py-2 text-[11.5px] font-medium transition",
                  color === c
                    ? "border-ink bg-ink text-paper"
                    : "border-line-strong text-ink-soft hover:border-ink bg-transparent"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.sizes?.length > 0 && (
        <div>
          <p className="eyebrow mb-2.5">
            {t("size")} — <span className="text-ink">{size}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  "border px-3.5 py-2 text-[11.5px] font-medium transition",
                  size === s
                    ? "border-ink bg-ink text-paper"
                    : "border-line-strong text-ink-soft hover:border-ink bg-transparent"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="border-ink/25 flex h-[3.25rem] items-center border">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="text-ink hover:bg-ink/5 flex h-full w-11 items-center justify-center transition"
            aria-label="-"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="text-ink w-9 text-center text-[13px] font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            disabled={quantity >= maxQuantity}
            className="text-ink hover:bg-ink/5 flex h-full w-11 items-center justify-center transition disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="+"
          >
            <Plus className="size-3.5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={handleAdd} disabled={unavailable} className="flex-1">
            {justAdded && <Check className="size-4" />}
            {unavailable ? t("outOfStock") : justAdded ? t("added") : t("addToCart")}
          </Button>
          <Button
            size="lg"
            variant="solid"
            onClick={handleBuyNow}
            disabled={unavailable}
            className="flex-1"
          >
            {t("buyNow")}
          </Button>
        </div>
      </div>

      {!unavailable && stockLeft !== null && stockLeft <= 5 && (
        <p className="text-[11.5px] font-medium text-amber-700">
          {locale === "ar"
            ? ui("stock_low", "فاضل {count} قطع بس في المخزن.").replace(
                "{count}",
                String(stockLeft)
              )
            : ui("stock_low", "Only {count} left in stock.").replace(
                "{count}",
                String(stockLeft)
              )}
        </p>
      )}

      {unavailable && (
        <p className="border-line bg-cream/60 text-ink border px-4 py-3 text-[11.5px] leading-relaxed">
          {ui(
            "out_of_stock_note",
            locale === "ar"
              ? "المنتج ده مش متوفر دلوقتي — كلمينا على واتساب ونبلغك أول ما يرجع."
              : "This piece is unavailable right now — message us on WhatsApp and we'll let you know when it's back."
          )}
        </p>
      )}
    </div>
  );
}
