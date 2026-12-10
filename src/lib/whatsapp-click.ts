"use client";

import type { WhatsappSource } from "@/lib/whatsapp-sources";

/**
 * Reports that a visitor opened WhatsApp. Call it from the click handler of the
 * link itself — never from a wrapper that might swallow the navigation — and
 * never await it.
 */
export function reportWhatsappClick(
  source: WhatsappSource,
  extra?: { itemCount?: number; subtotal?: number }
) {
  if (typeof window === "undefined") return;

  let device: "mobile" | "tablet" | "desktop" = "desktop";
  const w = window.innerWidth;
  if (w < 640) device = "mobile";
  else if (w < 1024) device = "tablet";

  const body = JSON.stringify({
    source,
    path: window.location.pathname.slice(0, 300),
    locale: document.documentElement.lang || undefined,
    device,
    ...extra,
  });

  try {
    if ("sendBeacon" in navigator) {
      navigator.sendBeacon(
        "/api/whatsapp-click",
        new Blob([body], { type: "application/json" })
      );
      return;
    }
  } catch {
    // Fall through to fetch.
  }

  fetch("/api/whatsapp-click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => null);
}
