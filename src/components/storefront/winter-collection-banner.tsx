import Image from "next/image";
import { ArrowUpRight, Snowflake } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function WinterCollectionBanner({ locale }: { locale: string }) {
  const isAr = locale === "ar";

  return (
    <section className="shell py-6 md:py-8" aria-labelledby="winter-collection-title">
      <div className="winter-collection-banner relative isolate flex min-h-48 items-center overflow-hidden border px-5 py-6 md:min-h-56 md:px-10">
        <div className="relative z-10 max-w-xl">
          <p className="eyebrow mb-2 flex items-center gap-2">
            <Snowflake className="size-3.5" />
            {isAr ? "دفا الموسم" : "A little winter warmth"}
          </p>
          <h2 id="winter-collection-title" className="display-md text-ink">
            Winter Collection
          </h2>
          <p className="text-ink-soft mt-2 max-w-sm text-[12.5px] leading-relaxed md:text-sm">
            {isAr
              ? "اختاري هديتك الشتوية المفضلة، بتفاصيل دافية وألوان هادية."
              : "Thoughtful gifts for chilly days, wrapped in warm details."}
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-2 border-b border-teal-800 pb-1 text-[10px] font-semibold tracking-[0.16em] text-teal-900 uppercase transition hover:text-teal-700"
          >
            {isAr ? "تسوقي الشتاء" : "Shop winter favorites"}
            <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="pointer-events-none absolute end-2 bottom-0 z-10 size-32 md:end-10 md:size-44">
          <Image
            src="/images/mascot-christmas.png"
            alt=""
            fill
            sizes="(max-width: 768px) 128px, 176px"
            className="object-contain object-bottom"
          />
        </div>
        <Snowflake
          className="text-turquoise/70 pointer-events-none absolute end-[35%] top-7 size-5"
          aria-hidden
        />
        <Snowflake
          className="text-turquoise/50 pointer-events-none absolute end-[28%] bottom-8 size-3"
          aria-hidden
        />
        <span
          className="winter-banner-glow pointer-events-none absolute -end-8 -top-10 size-48 rounded-full blur-3xl"
          aria-hidden
        />
      </div>
    </section>
  );
}
