"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

interface Testimonial {
  id: string;
  name_ar: string;
  name_en: string | null;
  message_ar: string;
  message_en: string | null;
  rating: number;
}

const AVATAR_TONES = [
  "bg-turquoise/25 text-teal-900",
  "bg-pink/35 text-teal-900",
  "bg-gold-soft text-teal-900",
  "bg-lavender/30 text-teal-900",
];

/**
 * Scroll-snap carousel. Native scrolling does the work, so it stays smooth on a
 * phone and works before/without JS; the arrows and dots are the enhancement.
 */
export function TestimonialsCarousel({
  testimonials,
  locale,
}: {
  testimonials: Testimonial[];
  locale: string;
}) {
  const isAr = locale === "ar";
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[i] as HTMLElement | undefined;
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
    setIndex(i);
  }, []);

  // Keep the dots in sync when the user swipes rather than clicking.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const width = track.clientWidth;
      if (!width) return;
      setIndex(Math.round(track.scrollLeft / width));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  const step = (dir: 1 | -1) =>
    goTo(Math.min(testimonials.length - 1, Math.max(0, index + dir)));

  return (
    <div>
      <div
        ref={trackRef}
        className="-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {testimonials.map((item, i) => {
          const name = isAr ? item.name_ar : (item.name_en ?? item.name_ar);
          const message = isAr ? item.message_ar : (item.message_en ?? item.message_ar);
          const initial = name.trim().charAt(0) || "★";

          return (
            <figure
              key={item.id}
              className={cn(
                "flex w-[85%] shrink-0 snap-start flex-col gap-3 rounded-2xl bg-teal-900/60 p-6 sm:w-[60%]",
                "border-cream/10 border md:w-auto",
                // Highlight the card currently in view on mobile.
                i === index ? "border-turquoise/40" : ""
              )}
            >
              <div className="flex items-center justify-between">
                <div className="text-turquoise flex gap-0.5 text-[11px]">
                  {Array.from({ length: Math.max(1, item.rating) }).map((_, star) => (
                    <span key={star} aria-hidden>
                      ★
                    </span>
                  ))}
                </div>
                <Quote className="text-turquoise/40 size-4" />
              </div>

              <blockquote className="text-cream/85 flex-1 text-[13.5px] leading-relaxed">
                {message}
              </blockquote>

              <figcaption className="border-cream/15 flex items-center gap-2.5 border-t pt-3">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
                    AVATAR_TONES[i % AVATAR_TONES.length]
                  )}
                  aria-hidden
                >
                  {initial}
                </span>
                <span className="text-cream/70 text-[10px] font-semibold tracking-[0.2em] uppercase">
                  {name}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Controls: phone-first, hidden once the grid takes over on desktop. */}
      <div className="mt-5 flex items-center justify-between md:hidden">
        <div className="flex gap-1.5">
          {testimonials.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${isAr ? "رأي" : "Review"} ${i + 1}`}
              className={cn(
                "h-1.5 transition-all",
                i === index ? "bg-turquoise w-6" : "bg-cream/25 w-1.5"
              )}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={isAr ? "السابق" : "Previous"}
            className="border-cream/20 text-cream/80 hover:bg-cream/10 inline-flex size-9 items-center justify-center rounded-full border transition"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={isAr ? "التالي" : "Next"}
            className="border-cream/20 text-cream/80 hover:bg-cream/10 inline-flex size-9 items-center justify-center rounded-full border transition"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
