"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/stores/favorites";
import { useEffect, useState } from "react";

export function FavoriteButton({
  productId,
  className,
  withLabel = false,
}: {
  productId: string;
  className?: string;
  withLabel?: boolean;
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
        "text-ink-soft hover:text-ink inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase transition",
        className
      )}
    >
      <Heart
        className={cn("size-4 transition", active && "fill-teddy text-teddy")}
        strokeWidth={1.5}
      />
      {withLabel && (active ? t("unfavorite") : t("favorite"))}
    </button>
  );
}
