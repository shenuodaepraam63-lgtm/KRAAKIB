import {
  BadgeCheck,
  Gift,
  Heart,
  MessageCircle,
  PenLine,
  Ribbon,
  Truck,
  type LucideIcon,
} from "lucide-react";

/**
 * Fares-style trust ticker: full-width burgundy bar with scalloped edges
 * and a continuous marquee of feature pills.
 */
const ICONS: LucideIcon[] = [
  Truck,
  Gift,
  Ribbon,
  PenLine,
  MessageCircle,
  Heart,
  BadgeCheck,
];

export function TrustStrip({ items }: { items: string[] }) {
  const list = items.length > 0 ? items : [];
  const loop = [...list, ...list];

  if (list.length === 0) return null;

  return (
    <section className="relative z-10 -mt-1">
      {/* scalloped top edge */}
      <div
        aria-hidden
        className="trust-scallop-top h-3 w-full"
      />

      <div className="bg-teal-900 text-cream overflow-hidden py-3.5">
        <div className="trust-marquee flex w-max items-center gap-8 whitespace-nowrap px-4">
          {loop.map((label, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <span
                key={`${label}-${i}`}
                className="inline-flex items-center gap-2 text-[12.5px] font-semibold tracking-wide"
              >
                <Icon className="size-3.5 shrink-0 opacity-90" strokeWidth={2} />
                {label}
                <span className="ms-1 text-[10px] text-[var(--color-gold-soft)] opacity-80">
                  ✦
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {/* scalloped bottom edge */}
      <div
        aria-hidden
        className="trust-scallop-bottom h-3 w-full"
      />
    </section>
  );
}
