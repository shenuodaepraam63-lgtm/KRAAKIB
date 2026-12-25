"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Search, X, SlidersHorizontal, ChevronDown } from "lucide-react";
import { AVAILABILITY_LABELS, type SortOption } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface ShopFiltersProps {
  categories: { slug: string; name: string }[];
  activeCategory?: string;
  total: number;
}

const SORTS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "sortNewest" },
  { value: "price_asc", label: "sortPriceAsc" },
  { value: "price_desc", label: "sortPriceDesc" },
  { value: "featured", label: "sortFeatured" },
];

export function ShopFilters({ categories, activeCategory, total }: ShopFiltersProps) {
  const t = useTranslations("shop");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [openPanel, setOpenPanel] = useState<"sort" | "filter" | null>(null);

  const availability = searchParams.getAll("availability");
  const sort = (searchParams.get("sort") as SortOption) ?? "newest";
  const activeCategoryParam = activeCategory ?? searchParams.get("category") ?? "";

  const push = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      startTransition(() => {
        const qs = params.toString();
        const base = activeCategory ? `/collections/${activeCategory}` : pathname;
        router.push(qs ? `${base}?${qs}` : base, { scroll: false });
      });
    },
    [searchParams, router, pathname, activeCategory]
  );

  function toggleAvailability(value: string) {
    push((params) => {
      const next = new Set(params.getAll("availability"));
      if (next.has(value)) next.delete(value);
      else next.add(value);
      params.delete("availability");
      next.forEach((v) => params.append("availability", v));
    });
  }

  const activeCount = availability.length + (searchParams.get("q") ? 1 : 0);

  return (
    <div
      className={cn(
        "border-line border-y bg-white/85 backdrop-blur",
        pending && "opacity-60"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        {/* categories */}
        <div className="flex flex-1 [scrollbar-width:none] items-center gap-4 overflow-x-auto">
          {!activeCategory && (
            <button
              type="button"
              onClick={() => push((p) => p.delete("category"))}
              className={cn(
                "rounded-full px-4 py-1.5 text-[11.5px] font-bold whitespace-nowrap transition",
                !activeCategoryParam
                  ? "text-cream bg-teal-700"
                  : "text-ink-soft bg-pink-soft/60 hover:bg-pink-soft"
              )}
            >
              {tc("shop")}
            </button>
          )}
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() =>
                activeCategory
                  ? push((p) => p.delete("category"))
                  : push((p) => p.set("category", c.slug))
              }
              className={cn(
                "rounded-full px-4 py-1.5 text-[11.5px] font-bold whitespace-nowrap transition",
                activeCategoryParam === c.slug
                  ? "text-cream bg-teal-700"
                  : "text-ink-soft bg-pink-soft/60 hover:bg-pink-soft"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* controls */}
        <div className="flex items-center gap-4">
          <span className="text-muted hidden text-[10px] tracking-[0.2em] uppercase sm:block">
            {t("results", { count: total })}
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenPanel(openPanel === "sort" ? null : "sort")}
              className="text-ink border-line flex items-center gap-1.5 rounded-full border bg-white px-4 py-1.5 text-[11px] font-bold hover:border-teal-700 hover:text-teal-700"
            >
              {t("sortLabel")}
              <ChevronDown className="size-3" strokeWidth={1.5} />
            </button>
            {openPanel === "sort" && (
              <div className="border-line absolute end-0 top-full z-40 mt-2 min-w-48 rounded-2xl border bg-white p-1.5 shadow-[0_30px_60px_-40px_rgba(42,15,27,0.5)]">
                {SORTS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => {
                      setOpenPanel(null);
                      push((p) => {
                        if (s.value === "newest") p.delete("sort");
                        else p.set("sort", s.value);
                      });
                    }}
                    className={cn(
                      "hover:bg-cream/60 block w-full px-3 py-2 text-start text-[12.5px] transition",
                      sort === s.value ? "text-ink font-semibold" : "text-muted"
                    )}
                  >
                    {t(s.label)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpenPanel(openPanel === "filter" ? null : "filter")}
            className="text-ink border-line flex items-center gap-1.5 rounded-full border bg-white px-4 py-1.5 text-[11px] font-bold hover:border-teal-700 hover:text-teal-700"
          >
            <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
            {t("filters")}
            {activeCount > 0 && (
              <span className="bg-ink text-paper flex size-4 items-center justify-center text-[8px]">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {openPanel === "filter" && (
        <div className="border-line border-t py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  push((p) => {
                    if (query.trim()) p.set("q", query.trim());
                    else p.delete("q");
                  });
                }}
                className="border-line-strong flex max-w-sm items-center gap-2 border-b pb-1"
              >
                <Search className="text-muted size-3.5" strokeWidth={1.5} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="placeholder:text-muted h-8 w-full bg-transparent text-[13px] outline-none"
                  aria-label={tc("search")}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      push((p) => p.delete("q"));
                    }}
                    aria-label={tc("clear")}
                  >
                    <X className="text-muted size-3.5" />
                  </button>
                )}
              </form>

              <div>
                <p className="eyebrow mb-2">{t("availability")}</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(AVAILABILITY_LABELS).map(([key, labels]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleAvailability(key)}
                      className={cn(
                        "border px-3 py-1.5 text-[11px] font-medium transition",
                        availability.includes(key)
                          ? "border-ink bg-ink text-paper"
                          : "border-line-strong text-ink-soft hover:border-ink"
                      )}
                    >
                      {locale === "ar" ? labels.ar : labels.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                push((p) => {
                  p.delete("q");
                  p.delete("availability");
                  p.delete("sort");
                })
              }
              className="text-muted hover:text-ink text-[11px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4"
            >
              {t("resetFilters")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
