import { BadgeCheck, Heart, MessageCircle, Sparkles, Truck, type LucideIcon } from "lucide-react";

/**
 * Five reassurance pills under the hero, exactly like the reference layout:
 * one rounded card, evenly spread, wraps on mobile.
 */
const ICONS: LucideIcon[] = [Truck, Heart, Sparkles, BadgeCheck, MessageCircle];

export function TrustStrip({ items }: { items: string[] }) {
  return (
    <section className="shell">
      <div className="border-line grid grid-cols-1 gap-px overflow-hidden rounded-[1.75rem] border bg-white/70 shadow-[0_20px_50px_-38px_rgba(42,15,27,0.4)] backdrop-blur sm:grid-cols-2 lg:grid-cols-5">
        {items.map((label, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <div
              key={label}
              className="border-line flex items-center justify-center gap-2.5 border-b px-4 py-4 last:border-b-0 sm:border-e lg:border-b-0 lg:last:border-e-0"
            >
              <Icon className="size-4 shrink-0 text-teal-700" strokeWidth={1.9} />
              <span className="text-ink-soft text-center text-[12px] leading-tight font-semibold">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
