"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Banner } from "@/types/db";
import { bannerButton, bannerSubtitle, bannerTitle } from "@/lib/content";
import { Button } from "@/components/ui/button";

interface HomeHeroProps {
  banners: Banner[];
  campaignStartIndex: number;
  locale: string;
  kicker: string;
  campaignKicker: string;
  title: string;
  accent: string;
  description: string;
  cta: string;
  ctaLink: string;
  secondaryCta: string;
  secondaryLink: string;
  winterTheme?: boolean;
}

export function HomeHero({
  banners,
  campaignStartIndex,
  locale,
  kicker,
  campaignKicker,
  title,
  accent,
  description,
  cta,
  ctaLink,
  secondaryCta,
  secondaryLink,
  winterTheme = false,
}: HomeHeroProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = banners.length ? banners : [null];
  const isAr = locale === "ar";
  const slide = slides[active] ?? slides[0];
  const isCampaign = active >= campaignStartIndex && banners.length > campaignStartIndex;
  const next = () => setActive((index) => (index + 1) % slides.length);
  const previous = () =>
    setActive((index) => (index - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (
      slides.length < 2 ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      6500
    );
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const heading = (slide && bannerTitle(slide, locale)) || title;
  const normalizePhrase = (value: string) =>
    value
      .normalize("NFKC")
      .replace(/[.…,:;!?؟،؛]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();
  const subheading =
    !isCampaign &&
    accent.trim() &&
    !normalizePhrase(heading).includes(normalizePhrase(accent))
      ? accent
      : "";
  const body = (slide && bannerSubtitle(slide, locale)) || description;
  const action = (slide && bannerButton(slide, locale)) || cta;
  const href = slide?.link_url || ctaLink;

  return (
    <section
      className="relative isolate"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[68vh] min-h-[480px] w-full overflow-hidden md:h-[78vh] md:min-h-[560px]">
        {slide?.image_url && (
          <Image
            key={slide.id}
            src={slide.image_url}
            alt={heading}
            fill
            priority={active === 0}
            sizes="100vw"
            className="animate-slow-zoom object-cover object-[70%_center] rtl:object-[30%_center]"
          />
        )}
        <div className="from-paper/95 via-paper/60 md:from-paper/90 md:via-paper/35 absolute inset-0 bg-gradient-to-t to-transparent md:bg-gradient-to-r md:to-transparent md:rtl:bg-gradient-to-l" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_100%,rgba(0,38,44,0.2)_0%,transparent_55%)] rtl:bg-[radial-gradient(120%_100%_at_100%_100%,rgba(0,38,44,0.2)_0%,transparent_55%)]" />
      </div>

      <div className="shell absolute inset-0 flex items-end pb-16 md:items-center md:pb-0">
        <div
          key={slide?.id ?? active}
          className="hero-copy-enter max-w-xl"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="eyebrow mb-4 md:mb-5">
            {isCampaign
              ? campaignKicker
              : winterTheme
                ? isAr
                  ? "كريسماس كراكيب — أجواء الموسم"
                  : "Christmas Karakeeb — the winter mood"
                : kicker}
          </p>
          <h1 className="display-xl text-ink">
            {heading}
            {subheading && (
              <span className="hero-subheading block text-teal-800 italic">{subheading}</span>
            )}
          </h1>
          <p className="text-ink-soft mt-5 max-w-md text-[13.5px] leading-relaxed md:mt-6 md:text-[14px]">
            {body}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-7">
            <Button asChild size="lg">
              <Link href={href}>{action}</Link>
            </Button>
            {!isCampaign && (
              <Button asChild variant="link" size="lg">
                <Link href={secondaryLink}>
                  {secondaryCta}
                  <ArrowRight className="size-3.5 rtl:-scale-x-100" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="shell absolute inset-x-0 bottom-5 flex items-center justify-between gap-3 md:bottom-8">
          <div
            className="flex items-center gap-2"
            aria-label={isAr ? "شرائح العرض" : "Hero slides"}
          >
            {slides.map((item, index) => (
              <button
                key={item?.id ?? index}
                type="button"
                onClick={() => setActive(index)}
                aria-label={
                  isAr ? `انتقل إلى العرض ${index + 1}` : `Go to slide ${index + 1}`
                }
                aria-current={active === index}
                className={`h-1 rounded-full transition-all ${active === index ? "w-9 bg-ink" : "bg-ink/30 hover:bg-ink/60 w-4"}`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={previous}
              aria-label={isAr ? "العرض السابق" : "Previous slide"}
              className="border-line bg-paper/85 text-ink grid size-10 place-items-center rounded-full border backdrop-blur transition hover:bg-white"
            >
              {isAr ? <ChevronRight /> : <ChevronLeft />}
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={isAr ? "العرض التالي" : "Next slide"}
              className="border-line bg-paper/85 text-ink grid size-10 place-items-center rounded-full border backdrop-blur transition hover:bg-white"
            >
              {isAr ? <ChevronLeft /> : <ChevronRight />}
            </button>
          </div>
          <span className="sr-only">
            {active + 1} / {slides.length}
          </span>
        </div>
      )}
    </section>
  );
}
