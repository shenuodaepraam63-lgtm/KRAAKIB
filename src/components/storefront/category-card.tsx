import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/db";

export function CategoryCard({
  category,
  locale,
  className,
}: {
  category: Category;
  locale: string;
  className?: string;
}) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className={cn(
        "group relative flex min-h-40 flex-col justify-end overflow-hidden rounded-card border border-line bg-cream p-5 shadow-card transition hover:shadow-lift",
        className
      )}
    >
      {category.image_url && (
        <Image
          src={category.image_url}
          alt={locale === "ar" ? category.name_ar : category.name_en}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-80"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-teal-900/85 via-teal-900/25 to-transparent" />
      <div className="relative flex items-end justify-between gap-2 text-cream">
        <div>
          <h3 className="text-xl text-cream">
            {locale === "ar" ? category.name_ar : category.name_en}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-cream/75">
            {locale === "ar" ? category.description_ar : category.description_en}
          </p>
        </div>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-turquoise text-teal-900 transition group-hover:rotate-45">
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </span>
      </div>
    </Link>
  );
}
