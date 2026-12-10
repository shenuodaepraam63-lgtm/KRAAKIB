"use client";

import { useTranslations } from "next-intl";
import { ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { selectCount, useCartStore } from "@/stores/cart";
import { useCartReady } from "@/stores/cart-hydration";
import { cn } from "@/lib/utils";

export function CartBadge({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const ready = useCartReady();
  const count = useCartStore(selectCount);

  return (
    <Link
      href="/cart"
      aria-label={t("cart")}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full border border-teal-900/15 bg-white/70 text-teal-900 transition hover:bg-cream",
        className
      )}
    >
      <ShoppingBag className="size-[18px]" />
      {ready && count > 0 && (
        <span className="absolute -top-1 -end-1 flex min-w-5 items-center justify-center rounded-full bg-teddy px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
