import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/db";

export function CategoryCard({
  category,
  locale,
  shopCta,
  className,
}: {
  category: Category;
  locale: string;
  shopCta?: string;
  className?: string;
}) {
  return (
    <Link href={`/collections/${category.slug}`} className={cn("group block", className)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f1ede4]">
        {category.image_url && (
          <Image
            src={category.image_url}
            alt={locale === "ar" ? category.name_ar : category.name_en}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        )}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <h3 className="text-ink text-[15px] font-medium">
          {locale === "ar" ? category.name_ar : category.name_en}
        </h3>
        <span className="text-muted group-hover:text-ink text-[10px] tracking-[0.18em] uppercase transition">
          {shopCta ?? (locale === "ar" ? "تسوقي" : "Shop")}
        </span>
      </div>
    </Link>
  );
}
