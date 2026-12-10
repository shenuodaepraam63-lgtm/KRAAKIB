"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/storefront/empty-state";
import { ProductCard } from "@/components/storefront/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavoritesStore } from "@/stores/favorites";
import type { Product } from "@/types/db";

export function FavoritesView({ products }: { products: Product[] }) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [mounted, setMounted] = useState(false);
  const ids = useFavoritesStore((s) => s.ids);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[3/4] rounded-card" />
        ))}
      </div>
    );
  }

  const saved = products.filter((p) => ids.includes(p.id));

  if (saved.length === 0) {
    return (
      <EmptyState
        title={locale === "ar" ? "مفيش مفضلة لسه" : "No favorites yet"}
        body={
          locale === "ar"
            ? "اضغطي على القلب في أي منتج يعجبك وهتلاقيه هنا."
            : "Tap the heart on any piece you love and it will show up here."
        }
        action={
          <Button asChild>
            <Link href="/shop">{tc("shopNow")}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-muted">
        {saved.length} {locale === "ar" ? "قطعة" : "pieces"}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {saved.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </div>
      <span className="sr-only">{t("favorites")}</span>
    </>
  );
}
