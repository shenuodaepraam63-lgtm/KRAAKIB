"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Scroll-snap shelf: touch/trackpad friendly, with a gentle timed advance. */
export function AutoCarousel({
  children,
  locale,
  label,
  className = "",
}: {
  children: ReactNode;
  locale: string;
  label: string;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);
  const didDragRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const isAr = locale === "ar";

  const goTo = useCallback((nextIndex: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    const items = track?.children;
    if (!track || !items?.length) return;
    const clamped = Math.max(0, Math.min(items.length - 1, nextIndex));
    (items[clamped] as HTMLElement).scrollIntoView({
      behavior,
      block: "nearest",
      inline: "start",
    });
    setIndex(clamped);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const updateIndex = () => {
      const items = Array.from(track.children) as HTMLElement[];
      if (!items.length) return;
      const trackRect = track.getBoundingClientRect();
      const start = isAr ? trackRect.right : trackRect.left;
      let closest = 0;
      let distance = Number.POSITIVE_INFINITY;
      items.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const edge = isAr ? rect.right : rect.left;
        const nextDistance = Math.abs(start - edge);
        if (nextDistance < distance) {
          closest = i;
          distance = nextDistance;
        }
      });
      setIndex(closest);
    };
    track.addEventListener("scroll", updateIndex, { passive: true });
    return () => track.removeEventListener("scroll", updateIndex);
  }, [isAr]);

  useEffect(() => {
    const track = trackRef.current;
    if (
      !track ||
      track.children.length < 2 ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    timerRef.current = window.setInterval(() => {
      const count = track.children.length;
      setIndex((current) => {
        const next = current >= count - 1 ? 0 : current + 1;
        const target = track.children[next] as HTMLElement | undefined;
        target?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
        return next;
      });
    }, 4200);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [paused, children]);

  const items = Array.isArray(children) ? children : [children];

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const delta = drag.startX - event.clientX;
    if (Math.abs(delta) > 5 && !drag.moved) {
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.moved) {
      setPaused(true);
      event.currentTarget.scrollLeft = drag.startScroll + delta * (isAr ? -1 : 1);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    didDragRef.current = drag.moved;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    window.setTimeout(() => {
      didDragRef.current = false;
      setPaused(false);
    }, 80);
  };

  return (
    <div
      className={`group/carousel relative ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setPaused(false);
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        dir={isAr ? "rtl" : "ltr"}
        aria-label={label}
        className="-mx-5 flex cursor-grab touch-pan-x snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto scroll-smooth px-5 pb-3 active:cursor-grabbing md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={(event) => {
          if (!didDragRef.current) return;
          event.preventDefault();
          event.stopPropagation();
          didDragRef.current = false;
        }}
      >
        {items.map((child, i) => (
          <div
            key={i}
            className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.7rem)] lg:w-[calc(25%-0.75rem)]"
          >
            {child}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="mt-4 flex items-center justify-between">
          {items.length <= 6 && (
            <div className="flex gap-1.5" aria-label={label}>
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={isAr ? `انتقل إلى العنصر ${i + 1}` : `Go to item ${i + 1}`}
                  aria-current={index === i}
                  className={`h-1 rounded-full transition-all ${index === i ? "w-7 bg-teal-900" : "bg-ink/25 hover:bg-ink/50 w-3"}`}
                />
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label={isAr ? "العنصر السابق" : "Previous item"}
              className="border-line bg-paper text-ink grid size-9 place-items-center rounded-full border transition hover:bg-white disabled:opacity-40"
            >
              {isAr ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronLeft className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index >= items.length - 1}
              aria-label={isAr ? "العنصر التالي" : "Next item"}
              className="border-line bg-paper text-ink grid size-9 place-items-center rounded-full border transition hover:bg-white disabled:opacity-40"
            >
              {isAr ? (
                <ChevronLeft className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
