"use client";

import { useCallback, useTransition } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AVAILABILITY_LABELS, type SortOption } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ShopFiltersProps {
  categories: { slug: string; name: string }[];
  activeCategory?: string;
}

export function ShopFilters({ categories, activeCategory }: ShopFiltersProps) {
  const t = useTranslations("shop");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [showFilters, setShowFilters] = useState(false);

  const availability = searchParams.getAll("availability");
  const sort = (searchParams.get("sort") as SortOption) ?? "newest";

  const push = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      startTransition(() => {
        const qs = params.toString();
        const base = activeCategory ? `/category/${activeCategory}` : pathname;
        router.push(qs ? `${base}?${qs}` : base);
      });
    },
    [searchParams, router, pathname, activeCategory]
  );

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    push((params) => {
      if (query.trim()) params.set("q", query.trim());
      else params.delete("q");
    });
  }

  function toggleAvailability(value: string) {
    push((params) => {
      const next = new Set(params.getAll("availability"));
      if (next.has(value)) next.delete(value);
      else next.add(value);
      params.delete("availability");
      next.forEach((v) => params.append("availability", v));
    });
  }

  const activeFilterCount = availability.length + (searchParams.get("q") ? 1 : 0);

  return (
    <div className={cn("space-y-4", pending && "opacity-70")}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <form onSubmit={submitSearch} className="relative flex-1">
          <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-11 rounded-full ps-11"
            aria-label={tc("search")}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                push((p) => p.delete("q"));
              }}
              className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-cream"
              aria-label={tc("clear")}
            >
              <X className="size-3.5" />
            </button>
          )}
        </form>

        <div className="flex gap-2">
          <Select
            value={sort}
            onValueChange={(value) =>
              push((params) => {
                if (value === "newest") params.delete("sort");
                else params.set("sort", value);
              })
            }
          >
            <SelectTrigger className="h-11 w-full rounded-full sm:w-52">
              <SelectValue placeholder={t("sortLabel")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t("sortNewest")}</SelectItem>
              <SelectItem value="price_asc">{t("sortPriceAsc")}</SelectItem>
              <SelectItem value="price_desc">{t("sortPriceDesc")}</SelectItem>
              <SelectItem value="featured">{t("sortFeatured")}</SelectItem>
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-teal-900 transition hover:bg-cream",
              showFilters && "border-teal-700 bg-cream"
            )}
          >
            <SlidersHorizontal className="size-4" />
            {t("filters")}
            {activeFilterCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-teddy text-[10px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="space-y-4 rounded-card border border-line bg-white p-4 shadow-card">
          {!activeCategory && categories.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted">
                {t("category")}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => push((p) => p.delete("category"))}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    !searchParams.get("category")
                      ? "border-teal-900 bg-teal-900 text-cream"
                      : "border-line text-teal-900 hover:bg-cream"
                  )}
                >
                  {t("allProducts")}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => push((p) => p.set("category", c.slug))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      searchParams.get("category") === c.slug
                        ? "border-teal-900 bg-teal-900 text-cream"
                        : "border-line text-teal-900 hover:bg-cream"
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted">
              {t("availability")}
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(AVAILABILITY_LABELS).map(([key, labels]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleAvailability(key)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    availability.includes(key)
                      ? "border-teal-900 bg-teal-900 text-cream"
                      : "border-line text-teal-900 hover:bg-cream"
                  )}
                >
                  {locale === "ar" ? labels.ar : labels.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between border-t border-line pt-3">
            <button
              type="button"
              onClick={() =>
                push((params) => {
                  params.delete("q");
                  params.delete("availability");
                  params.delete("sort");
                })
              }
              className="text-xs font-semibold text-teddy hover:underline"
            >
              {t("resetFilters")}
            </button>
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="text-xs font-semibold text-teal-900 hover:underline"
            >
              {tc("apply")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
