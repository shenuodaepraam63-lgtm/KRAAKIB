"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cart";
import { toCartItem } from "@/lib/cart-item";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/db";

export function AddToCartForm({
  product,
  locale,
}: {
  product: Product;
  locale: string;
}) {
  const t = useTranslations("product");
  const addItem = useCartStore((s) => s.addItem);
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string | null>(product.colors?.[0] ?? null);
  const [size, setSize] = useState<string | null>(product.sizes?.[0] ?? null);
  const [justAdded, setJustAdded] = useState(false);

  const unavailable =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable";

  function handleAdd() {
    addItem(toCartItem(product, { color, size, quantity }));
    toast.success(t("added"), {
      description: locale === "ar" ? product.name_ar : product.name_en,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <div className="space-y-5">
      {product.colors?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">
            {t("color")}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-pressed={color === c}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  color === c
                    ? "border-teal-900 bg-teal-900 text-cream"
                    : "border-line bg-white text-teal-900 hover:bg-cream"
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
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">
            {t("size")}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  size === s
                    ? "border-teal-900 bg-teal-900 text-cream"
                    : "border-line bg-white text-teal-900 hover:bg-cream"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-line bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-10 items-center justify-center rounded-full text-teal-900 transition hover:bg-cream"
            aria-label="-"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center text-sm font-bold text-teal-900">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="flex size-10 items-center justify-center rounded-full text-teal-900 transition hover:bg-cream"
            aria-label="+"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          size="lg"
          onClick={handleAdd}
          disabled={unavailable}
          className="flex-1 min-w-44"
        >
          {justAdded ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
          {unavailable ? t("outOfStock") : justAdded ? t("added") : t("addToCart")}
        </Button>
      </div>

      {unavailable && (
        <p className="rounded-xl bg-cream px-4 py-2.5 text-xs font-medium text-teal-900">
          {locale === "ar"
            ? "المنتج ده مش متوفر دلوقتي — كلمينا على واتساب ونبلغك أول ما يرجع."
            : "This piece is unavailable right now — message us on WhatsApp and we'll let you know when it's back."}
        </p>
      )}
    </div>
  );
}
