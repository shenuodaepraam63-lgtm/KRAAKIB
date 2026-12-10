import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  locale,
  className,
  compact = false,
}: {
  locale: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/${locale}`}
      aria-label="KRAAKIB — home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative flex size-11 items-center justify-center rounded-2xl bg-teal-900 text-cream shadow-soft transition group-hover:-rotate-3">
        <span className="font-[family-name:var(--font-arabic-display)] text-2xl leading-none">
          ك
        </span>
        <span className="absolute -top-1.5 -end-1 text-turquoise text-[10px]">✦</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-[0.18em] text-teal-900">
          KRAAKIB
        </span>
        {!compact && (
          <span className="mt-0.5 font-[family-name:var(--font-arabic-body)] text-[11px] text-teddy">
            {locale === "ar" ? "منتجات يدوية بحب" : "handmade with love"}
          </span>
        )}
      </span>
    </Link>
  );
}
