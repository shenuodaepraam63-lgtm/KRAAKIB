import { Quote, Star } from "lucide-react";
import { ReviewForm } from "@/components/storefront/review-form";
import type { Testimonial } from "@/types/db";

/**
 * Customer words — count chip in the header, rounded cards with stars,
 * author line and the review form underneath (same API as before).
 */
export function ReviewsWall({
  testimonials,
  locale,
  eyebrow,
  title,
  subtitle,
  countLabel,
  sourceLabel,
  authorFallback,
}: {
  testimonials: Testimonial[];
  locale: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  countLabel: string;
  sourceLabel: string;
  authorFallback: string;
}) {
  const isAr = locale === "ar";
  const shown = testimonials.slice(0, 6);

  return (
    <section className="relative overflow-hidden bg-teal-900 py-14 md:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_15%_0%,rgba(255,176,198,0.16)_0%,transparent_55%),radial-gradient(80%_60%_at_100%_100%,rgba(192,138,62,0.14)_0%,transparent_55%)]"
      />
      <div className="shell relative">
        <div className="mb-10 flex flex-col items-center gap-4 text-center">
          <p className="text-turquoise text-[11px] font-bold tracking-[0.22em] uppercase">
            {eyebrow}
          </p>
          <h2 className="section-title !text-cream">{title}</h2>
          <p className="max-w-md text-[13.5px] leading-relaxed text-cream/70">
            {subtitle}
          </p>
          <span className="border-cream/25 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11.5px] font-bold text-cream">
            <Star className="size-3.5 fill-gold-soft text-gold-soft" strokeWidth={0} />
            {countLabel}
          </span>
        </div>

        {shown.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((item) => {
              const name = isAr ? item.name_ar : (item.name_en ?? item.name_ar);
              const message = isAr
                ? item.message_ar
                : (item.message_en ?? item.message_ar);
              return (
                <figure
                  key={item.id}
                  className="border-cream/12 flex h-full flex-col gap-3 rounded-[1.6rem] border bg-white/[0.06] p-5 backdrop-blur-sm md:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex gap-0.5 text-gold-soft">
                      {Array.from({ length: Math.max(1, item.rating) }).map((_, i) => (
                        <Star key={i} className="size-3.5 fill-gold-soft" strokeWidth={0} />
                      ))}
                    </span>
                    <Quote className="size-4 text-turquoise/50" />
                  </div>
                  <blockquote className="flex-1 text-[13px] leading-7 text-cream/85">
                    {message}
                  </blockquote>
                  <figcaption className="border-cream/12 flex items-center justify-between gap-3 border-t pt-3">
                    <span className="text-[12px] font-bold text-cream">
                      {name || authorFallback}
                    </span>
                    <span className="text-[10.5px] font-semibold tracking-[0.12em] text-cream/55 uppercase">
                      {sourceLabel}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ) : null}

        <div className="mt-9 flex justify-center">
          <ReviewForm locale={locale} />
        </div>
      </div>
    </section>
  );
}
