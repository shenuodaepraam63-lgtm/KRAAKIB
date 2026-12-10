"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackVisit } from "@/lib/visits";

/**
 * Records each page view into localStorage. Renders nothing and never blocks
 * paint; all work happens after mount so the page is readable with JS off.
 */
export function VisitTracker({ locale }: { locale: string }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    try {
      trackVisit(pathname, locale);
    } catch {
      // Tracking must never break the storefront.
    }
  }, [pathname, locale]);

  return null;
}
