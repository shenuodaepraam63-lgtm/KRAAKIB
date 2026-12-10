import Image from "next/image";
import { Link } from "@/i18n/navigation";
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
  const images = product.product_images ?? [];
  const primary = images[0]?.url ?? "/images/hero.jpg";
  const secondary = images[1]?.url ?? primary;
  const availability = AVAILABILITY_LABELS[product.availability];
  const onSale = product.compare_at_price && product.compare_at_price > product.price;
  const soldOut =
    product.availability === "out_of_stock" ||
    product.availability === "temporarily_unavailable";

  return (
    <article className={cn("group relative", className)}>
      <Link href={`/product/${product.slug}`} className="block">
        <div className="card-media relative aspect-[4/5] overflow-hidden bg-[#f1ede4]">
          <Image
            src={primary}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className={cn(
              "primary object-cover",
              soldOut && "opacity-80 saturate-[0.85]"
            )}
          />
          {secondary !== primary && (
            <Image
              src={secondary}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="secondary object-cover"
              aria-hidden
            />
          )}

          {/* corner labels */}
          <div className="absolute start-3 top-3 flex flex-col items-start gap-1">
            {onSale && (
              <span className="bg-ink text-paper px-2 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                {locale === "ar" ? "خصم" : "Sale"}
              </span>
            )}
            {product.is_new_arrival && !onSale && (
              <span className="bg-paper/95 text-ink px-2 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                {locale === "ar" ? "جديد" : "New"}
              </span>
            )}
            {soldOut && (
              <span className="bg-paper/95 text-muted px-2 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase">
                {locale === "ar" ? "غير متوفر" : "Sold out"}
              </span>
            )}
          </div>

          {/* quick view */}
          <span className="border-ink/10 bg-paper/95 text-ink pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 border py-2.5 text-center text-[10px] font-semibold tracking-[0.2em] uppercase opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {locale === "ar" ? "نظرة سريعة" : "Quick view"}
          </span>
        </div>

        <div className="pt-3.5">
          <h3 className="text-ink truncate text-[15px] leading-snug font-medium">
            {name}
          </h3>
          <div className="mt-1 flex items-baseline gap-2 text-[13px]">
            <span className={cn("font-semibold", onSale ? "text-ink" : "text-ink-soft")}>
              {formatPrice(product.price, locale)}
            </span>
            {onSale && (
              <span className="text-muted text-[11.5px] line-through">
                {formatPrice(product.compare_at_price!, locale)}
              </span>
            )}
          </div>
          {product.availability === "made_to_order" && (
            <p className="text-teddy mt-1 text-[10px] tracking-[0.16em] uppercase">
              {locale === "ar" ? availability.ar : availability.en}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

export function AllProductsCard({
  locale,
  label,
  title,
  cta,
}: {
  locale: string;
  label: string;
  title: string;
  cta: string;
}) {
  return (
    <Link href="/shop" className="group block">
      <div className="text-ink relative flex aspect-[4/5] flex-col justify-between overflow-hidden bg-[#eadfce] p-5">
        <Image
          src="/images/hero-editorial.jpg"
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-70"
        />
        <span className="eyebrow text-ink/70 relative">{label}</span>
        <div className="relative">
          <h3 className="display-md text-ink text-[1.6rem] leading-tight">{title}</h3>
          <span className="border-ink mt-3 inline-flex items-center gap-2 border-b pb-1 text-[10px] font-semibold tracking-[0.2em] uppercase">
            {cta}
          </span>
        </div>
      </div>
    </Link>
  );
}
