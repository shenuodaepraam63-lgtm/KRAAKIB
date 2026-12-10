import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "./favorite-button";
import { formatPrice, cn } from "@/lib/utils";
import { AVAILABILITY_LABELS } from "@/lib/constants";
import type { Product } from "@/types/db";

export function ProductCard({
  product,
  locale,
  priority = false,
  className,
}: {
  product: Product;
  locale: string;
  priority?: boolean;
  className?: string;
}) {
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const image = product.product_images?.[0]?.url ?? "/images/hero.jpg";
  const availability = AVAILABILITY_LABELS[product.availability];
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null;
  const soldOut =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        className
      )}
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-cream">
        <Image
          src={image}
          alt={locale === "ar" ? product.name_ar : product.name_en}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          className={cn(
            "object-cover transition-transform duration-700 group-hover:scale-105",
            soldOut && "opacity-70 saturate-50"
          )}
        />
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {product.is_new_arrival && (
            <Badge variant="turquoise">{locale === "ar" ? "جديد" : "New"}</Badge>
          )}
          {discount && <Badge variant="pink">-{discount}%</Badge>}
          {soldOut && (
            <Badge variant="muted">
              {locale === "ar" ? "غير متوفر" : "Sold out"}
            </Badge>
          )}
        </div>
      </Link>
      <FavoriteButton productId={product.id} className="absolute end-3 top-3" />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-teddy">
          {locale === "ar"
            ? product.categories?.name_ar
            : product.categories?.name_en}
        </span>
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 text-base font-semibold leading-snug text-teal-900 transition hover:text-teal-700"
        >
          {name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-teal-900">
              {formatPrice(product.price, locale)}
            </span>
            {product.compare_at_price && (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.compare_at_price, locale)}
              </span>
            )}
          </div>
          <span
            className={cn(
              "text-[10px] font-semibold",
              product.availability === "available" ? "text-emerald-700" : "text-muted"
            )}
          >
            {locale === "ar" ? availability.ar : availability.en}
          </span>
        </div>
      </div>
    </article>
  );
}
