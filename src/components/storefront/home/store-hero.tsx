import Image from "next/image";
import { ArrowLeft, Sparkles, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";

/**
 * Storefront hero — static editorial block (no slider): headline + line +
 * two calls to action on one side, a soft photo stack on the other.
 * Copy and imagery are owner-editable (site settings / hero banner).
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
    <section className="relative overflow-hidden">
      {/* soft rose wash + glow blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_85%_-10%,var(--color-turquoise-soft)_0%,transparent_55%),radial-gradient(90%_70%_at_0%_100%,var(--color-pink-soft)_0%,transparent_60%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 end-[-6rem] -z-10 size-[26rem] rounded-full bg-turquoise/25 blur-[90px]"
      />

      <div className="shell grid items-center gap-10 py-12 md:grid-cols-2 md:gap-14 md:py-20">
        <div className="reveal-now max-w-xl">
          <span className="chip-label !border-teal-700/15 !bg-white/80 text-teal-700 backdrop-blur">
            <Sparkles className="size-3.5" strokeWidth={2} />
            {kicker}
          </span>

          <h1 className="display-xl text-ink mt-5">
            {title}
            {accent ? (
              <span className="text-teal-700 block">{accent}</span>
            ) : null}
          </h1>

          <p className="text-ink-soft mt-5 max-w-md text-[14.5px] leading-relaxed md:text-[15.5px]">
            {subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={primaryHref}
              className="bg-teal-700 text-cream inline-flex h-12 items-center gap-2 rounded-full px-7 text-[13.5px] font-bold shadow-[0_18px_40px_-20px_rgba(194,40,90,0.75)] transition hover:bg-teal-800 hover:shadow-[0_22px_48px_-20px_rgba(194,40,90,0.85)]"
            >
              {primaryCta}
              <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={2} />
            </Link>
            <Link
              href={secondaryHref}
              className="border-ink/15 text-ink inline-flex h-12 items-center rounded-full border bg-white/70 px-6 text-[13px] font-semibold backdrop-blur transition hover:border-teal-700 hover:text-teal-700"
            >
              {secondaryCta}
            </Link>
          </div>

          <div className="border-line mt-9 flex items-center gap-4 border-t pt-5">
            <div className="flex -space-x-2 rtl:space-x-reverse">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="border-paper grid size-8 place-items-center rounded-full border-2 bg-teal-700 text-[10px] font-bold text-white"
                  style={{ opacity: 1 - i * 0.18 }}
                  aria-hidden
                >
                  <Star className="size-3.5 fill-white" strokeWidth={0} />
                </span>
              ))}
            </div>
            <p className="text-muted text-[12px] leading-tight">
              <span className="text-ink font-bold tabular-nums">{ratingValue}</span>{" "}
              {ratingLabel}
            </p>
          </div>
        </div>

        {/* photo stack */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.75rem] bg-cream-50 shadow-[0_50px_90px_-50px_rgba(42,15,27,0.45)]">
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
              className="absolute inset-0 bg-gradient-to-t from-[rgba(42,12,26,0.35)] via-transparent to-transparent"
            />
          </div>

          {secondaryImage ? (
            <div className="border-paper absolute -bottom-6 start-2 hidden size-36 overflow-hidden rounded-[1.75rem] border-[6px] shadow-[0_30px_60px_-30px_rgba(42,15,27,0.5)] sm:block md:size-44">
              <Image
                src={secondaryImage}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="absolute -top-4 end-4 hidden items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[11px] font-bold text-teal-700 shadow-[0_18px_40px_-24px_rgba(42,15,27,0.5)] backdrop-blur md:flex">
            <Sparkles className="size-3.5" />
            {isAr ? "تغليف هدية مجاني" : "Free gift wrap"}
          </div>
        </div>
      </div>
    </section>
  );
}
