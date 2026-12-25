import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/db";

/**
 * Tall category tile: photo, item count badge, name + arrow.
 * Used by the "تسوق حسب الفئة" shelf.
 */
export function CategoryCard({
  category,
  locale,
  shopCta,
  count,
  className,
}: {
  category: Category;
  locale: string;
  shopCta?: string;
  count?: number;
  className?: string;
}) {
  const isAr = locale === "ar";
  const name = isAr ? category.name_ar : category.name_en;

  return (
    <Link
      href={`/collections/${category.slug}`}
      className={cn("group block", className)}
      aria-label={name}
    >
      <div className="bg-pink-soft relative aspect-square overflow-hidden rounded-[2rem] sm:aspect-[4/5]">
        {category.image_url ? (
          <Image
            src={category.image_url}
            alt={name}
            fill
            sizes="(max-width: 768px) 86vw, 30vw"
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : null}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[rgba(42,12,26,0.72)] via-[rgba(42,12,26,0.08)] to-transparent"
        />
        <span className="text-ink absolute end-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10.5px] font-bold backdrop-blur">
          {isAr
            ? `${count ?? 0} قطعة`
            : `${count ?? 0} ${count === 1 ? "item" : "items"}`}
        </span>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
          <div>
            <h3 className="text-[17px] leading-tight font-extrabold text-white md:text-[19px]">
              {name}
            </h3>
            <span className="mt-1 inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-white/80 uppercase">
              {shopCta ?? (isAr ? "تسوقي" : "Shop")}
            </span>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-white text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
            <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}
