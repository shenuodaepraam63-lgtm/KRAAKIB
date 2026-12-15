"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Globe button that flips the current page between Arabic and English.
 * Replaces the old "EN / ع" text pair — one universally recognised icon,
 * always visible in the header next to the cart.
 */
export function LocaleSwitch({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const next: "ar" | "en" = locale === "ar" ? "en" : "ar";

  function switchTo() {
    const search = typeof window === "undefined" ? "" : window.location.search;
    const query = Object.fromEntries(new URLSearchParams(search).entries());
    router.replace({ pathname, query }, { locale: next });
  }

  const label =
    locale === "ar" ? "تبديل اللغة إلى الإنجليزية" : "Switch language to Arabic";

  return (
    <button
      type="button"
      onClick={switchTo}
      aria-label={label}
      title={label}
      className={cn(
        "text-ink inline-flex size-9 items-center justify-center transition hover:opacity-60",
        className
      )}
    >
      <Globe className="size-[18px]" strokeWidth={1.5} />
    </button>
  );
}
