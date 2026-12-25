import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/db";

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
  return (
    <Link href={`/collections/${category.slug}`} className={cn("group block", className)}>
      <div className="bg-gold-tint relative aspect-[3/4] overflow-hidden rounded-2xl">
        {category.image_url && (
          <Image
            src={category.image_url}
            alt={isAr ? category.name_ar : category.name_en}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute top-3 right-3 rounded-full bg-[#201216]/72 px-3 py-1 text-[10.5px] font-semibold text-white tabular-nums backdrop-blur-sm">
          {isAr ? `${count ?? 0} قطعة` : `${count ?? 0} pieces`}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <h3 className="text-ink text-[15px] font-medium">
          {isAr ? category.name_ar : category.name_en}
        </h3>
        <span className="text-muted group-hover:text-ink text-[10px] tracking-[0.18em] uppercase transition">
          {shopCta ?? (isAr ? "تسوقي" : "Shop")}
        </span>
      </div>
    </Link>
  );
}
