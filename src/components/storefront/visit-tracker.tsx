"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackVisit, VISITOR_KEY } from "@/lib/visits";

function deviceKind(): "mobile" | "tablet" | "desktop" {
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function visitorId(): string | null {
  try {
    return window.localStorage.getItem(VISITOR_KEY);
  } catch {
    return null;
  }
}

/**
 * Sends one lightweight pageview beacon so the owner can see how many people
 * actually visit — not just this device.
 *
 * Deliberately quiet:
 *   - No cookies, no IP stored, no fingerprint: just the random id already in
 *     localStorage.
 *   - A path is sent at most once per 30 minutes per browser, so back buttons
 *     and repeated taps do not inflate the count.
 *   - Uses sendBeacon when available; failure is silent and never blocks paint.
 */
export function VisitTracker({ locale }: { locale: string }) {
  const pathname = usePathname();
  const lastSent = useRef<{ path: string; at: number } | null>(null);

  // Local history first: it already powers the per-device panel.
  useEffect(() => {
    if (!pathname) return;
    try {
      trackVisit(pathname, locale);
    } catch {
      // Tracking must never break the storefront.
    }
  }, [pathname, locale]);

  useEffect(() => {
    if (!pathname) return;

    const now = Date.now();
    const previous = lastSent.current;
    if (previous && previous.path === pathname && now - previous.at < 30 * 60_000) {
      return;
    }
    lastSent.current = { path: pathname, at: now };

    const id = visitorId();
    if (!id) return;

    let referrer: string | null = null;
    try {
      if (document.referrer && !document.referrer.startsWith(location.origin)) {
        referrer = new URL(document.referrer).hostname;
      }
    } catch {
      referrer = null;
    }

    const body = JSON.stringify({
      visitorId: id,
      path: pathname,
      locale,
      device: deviceKind(),
      referrer,
    });

    try {
      if ("sendBeacon" in navigator) {
        navigator.sendBeacon(
          "/api/visit",
          new Blob([body], { type: "application/json" })
        );
        return;
      }
    } catch {
      // Fall through to fetch.
    }

    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => null);
  }, [pathname, locale]);

  return null;
}
