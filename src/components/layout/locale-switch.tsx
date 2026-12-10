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
    // Read the query string on demand so the header stays statically renderable.
    const search = typeof window === "undefined" ? "" : window.location.search;
    const query = Object.fromEntries(new URLSearchParams(search).entries());
    router.replace({ pathname, query }, { locale: next });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-teal-900/15 bg-white/70 p-0.5 text-[11px] font-semibold",
        className
      )}
      role="group"
      aria-label="Language"
    >
      {(["ar", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchTo(code)}
          aria-pressed={locale === code}
          className={cn(
            "rounded-full px-2.5 py-1 transition",
            locale === code
              ? "bg-teal-900 text-cream"
              : "text-teal-900 hover:bg-teal-900/5"
          )}
        >
          {code === "ar" ? "ع" : "EN"}
        </button>
      ))}
    </div>
  );
}
