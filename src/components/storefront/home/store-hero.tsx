import Image from "next/image";
import { ArrowLeft, Gift } from "lucide-react";
import { Link } from "@/i18n/navigation";

/**
 * Fares-inspired hero: full-bleed gift photography with bold Arabic
 * headline overlay, dual CTAs, and warm burgundy accents.
 */
export function StoreHero({
  locale,
  kicker,
  title,
  accent,
  subtitle,
  primaryCta,
  primaryHref,
  secondaryCta,
  secondaryHref,
  image,
  secondaryImage,
  ratingLabel,
  ratingValue,
}: {
  locale: string;
  kicker: string;
  title: string;
  accent: string;
  subtitle: string;
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryHref: string;
  image: string;
  secondaryImage: string;
  ratingLabel: string;
  ratingValue: string;
}) {
  const isAr = locale === "ar";

  return (
    <section className="relative overflow-hidden bg-[var(--color-cream)]">
      <div className="shell relative grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 md:py-16 lg:py-20">
        {/* Copy */}
        <div className="reveal-now relative z-10 order-2 max-w-xl md:order-1">
          {kicker ? (
            <span className="chip-label !border-[var(--color-teal-800)]/20 !bg-white/90 text-[var(--color-teal-800)] backdrop-blur">
              <Gift className="size-3.5" strokeWidth={2} />
              {kicker}
            </span>
          ) : null}

          <h1 className="display-xl text-ink mt-5">
            {title}
            {accent ? (
              <span className="mt-1 block text-[var(--color-teal-700)]">{accent}</span>
            ) : null}
          </h1>

          {subtitle ? (
            <p className="text-ink-soft mt-5 max-w-md text-[14.5px] leading-relaxed md:text-[15.5px]">
              {subtitle}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={primaryHref}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--color-teal-800)] px-7 text-[13.5px] font-bold text-[var(--color-cream)] shadow-[0_18px_40px_-18px_rgba(92,26,50,0.55)] transition hover:bg-[var(--color-teal-900)]"
            >
              {primaryCta}
              <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={2} />
            </Link>
            <Link
              href={secondaryHref}
              className="inline-flex h-12 items-center rounded-full border border-[var(--color-line-strong)] bg-white/80 px-6 text-[13px] font-semibold text-ink backdrop-blur transition hover:border-[var(--color-teal-700)] hover:text-[var(--color-teal-700)]"
            >
              {secondaryCta}
            </Link>
          </div>

          {ratingValue ? (
            <p className="text-muted mt-8 text-[12.5px]">
              <span className="text-ink font-bold tabular-nums">{ratingValue}</span>{" "}
              {ratingLabel}
            </p>
          ) : null}
        </div>

        {/* Media */}
        <div className="relative order-1 mx-auto w-full max-w-lg md:order-2">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] bg-[var(--color-cream-50)] shadow-[0_40px_80px_-40px_rgba(31,10,18,0.45)] ring-1 ring-[var(--color-line)] md:rounded-[2.25rem]">
            {image ? (
              <Image
                src={image}
                alt={title}
                fill
                priority
                sizes="(max-width: 768px) 92vw, 44vw"
                className="object-cover"
              />
            ) : null}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[rgba(31,10,18,0.4)] via-transparent to-transparent"
            />
          </div>

          {secondaryImage ? (
            <div className="absolute -bottom-5 start-3 hidden size-32 overflow-hidden rounded-[1.35rem] border-[5px] border-[var(--color-paper)] shadow-[0_24px_50px_-24px_rgba(31,10,18,0.5)] sm:block md:size-40">
              <Image
                src={secondaryImage}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
