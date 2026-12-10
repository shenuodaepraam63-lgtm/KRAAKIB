"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

export function LocaleSwitch({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: "ar" | "en") {
    if (next === locale) return;
    const search = typeof window === "undefined" ? "" : window.location.search;
    const query = Object.fromEntries(new URLSearchParams(search).entries());
    router.replace({ pathname, query }, { locale: next });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase",
        className
      )}
      role="group"
      aria-label="Language"
    >
      {(["en", "ar"] as const).map((code, i) => (
        <span key={code} className="flex items-center gap-1.5">
          {i === 1 && <span className="text-line-strong">/</span>}
          <button
            type="button"
            onClick={() => switchTo(code)}
            aria-pressed={locale === code}
            className={cn(
              "transition",
              locale === code
                ? "text-ink underline decoration-1 underline-offset-4"
                : "text-muted hover:text-ink"
            )}
          >
            {code === "ar" ? "ع" : "EN"}
          </button>
        </span>
      ))}
    </div>
  );
}
