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
        "text-ink relative inline-flex size-9 items-center justify-center transition hover:opacity-60",
        className
      )}
    >
      <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
      {ready && count > 0 && (
        <span className="text-cream absolute end-0 top-0 flex size-3.5 items-center justify-center rounded-full bg-teal-900 text-[8px] font-bold">
          {count}
        </span>
      )}
    </Link>
  );
}
