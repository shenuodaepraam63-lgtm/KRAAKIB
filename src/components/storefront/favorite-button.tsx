"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favorites";
import { useEffect, useState } from "react";

export function FavoriteButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const t = useTranslations("product");
  const [mounted, setMounted] = useState(false);
  const ids = useFavoritesStore((s) => s.ids);
  const toggle = useFavoritesStore((s) => s.toggle);
  useEffect(() => setMounted(true), []);
  const active = mounted && ids.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={active ? t("unfavorite") : t("favorite")}
      aria-pressed={active}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/90 text-teal-900 shadow-sm backdrop-blur transition hover:bg-pink/40",
        className
      )}
    >
      <Heart
        className={cn("size-4 transition", active && "fill-teddy text-teddy")}
      />
    </button>
  );
}
