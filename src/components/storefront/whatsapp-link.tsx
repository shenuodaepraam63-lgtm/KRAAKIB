"use client";

import type { ReactNode } from "react";
import { reportWhatsappClick } from "@/lib/whatsapp-click";
import type { WhatsappSource } from "@/lib/whatsapp-sources";
import { cn } from "@/lib/utils";

/**
 * A WhatsApp anchor that counts itself when tapped.
 *
 * Rendering stays a plain <a href="https://wa.me/...">: no JavaScript is needed
 * to open WhatsApp, and the click is reported on the way out.
 */
export function WhatsappLink({
  number,
  message,
  source,
  className,
  children,
  ariaLabel,
  dir,
  itemCount,
  subtotal,
}: {
  number: string;
  message?: string;
  source: WhatsappSource;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
  dir?: "ltr" | "rtl";
  itemCount?: number;
  subtotal?: number;
}) {
  const digits = number.replace(/\D/g, "");
  const href = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      dir={dir}
      onClick={() => reportWhatsappClick(source, { itemCount, subtotal })}
      className={cn(className)}
    >
      {children}
    </a>
  );
}
