"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { MESSAGES, type Locale } from "@/lib/messages";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./product-card";
import { AutoCarousel } from "./auto-carousel";
import { EmptyState } from "./empty-state";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/db";

interface ProductGridProps {
  initialProducts: Product[];
  total: number;
  locale: string;
  query: Record<string, string | string[]>;
  resetHref?: string;
}

export function ProductGrid({
  initialProducts,
  total,
  locale,
  query,
  resetHref,
}: ProductGridProps) {
  const t = useTranslations("shop");
  const tc = useTranslations("common");
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();

  async function loadMore() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
        else params.set(key, value);
      });
      params.set("offset", String(products.length));
      params.set("limit", "12");
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) {
        // Keep the list we already have and say why — no raw code, no blank page.
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        toast.error(data.message ?? MESSAGES.SERVER_ERROR[locale as Locale]);
        return;
      }
      const data = (await res.json()) as { items: Product[] };
      startTransition(() => setProducts((prev) => [...prev, ...data.items]));
    } catch {
      toast.error(MESSAGES.NETWORK[locale as Locale]);
    } finally {
      setLoading(false);
    }
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title={t("noResults")}
        body={t("noResultsBody")}
        action={
          <Button asChild variant="outline">
            <Link href={resetHref ?? "/shop"}>{t("resetFilters")}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <p className="text-muted text-[10px] font-semibold tracking-[0.2em] uppercase">
        {t("results", { count: total })}
      </p>
      <AutoCarousel locale={locale} label={locale === "ar" ? "المنتجات" : "Products"}>
        {products.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            locale={locale}
            priority={i < 4}
          />
        ))}
      </AutoCarousel>
      {products.length < total && (
        <div className="flex justify-center">
          <Button onClick={loadMore} disabled={loading} variant="outline" size="lg">
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? t("loadingMore") : t("loadMore")}
          </Button>
        </div>
      )}
      <span className="sr-only">{tc("loading")}</span>
    </div>
  );
}
