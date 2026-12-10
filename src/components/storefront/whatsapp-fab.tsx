"use client";

import { useLocale } from "next-intl";
import { MessageCircle } from "lucide-react";

export function WhatsAppFab({ number, label }: { number: string; label: string }) {
  const locale = useLocale();
  const message =
    locale === "ar"
      ? "مرحباً كراكيب! عايزة أستفسر عن منتج 🧸"
      : "Hi KRAAKIB! I'd like to ask about a product 🧸";

  return (
    <a
      href={`https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group border-ink/10 bg-paper text-ink shadow-lift hover:bg-ink hover:text-paper fixed end-5 bottom-5 z-30 flex items-center gap-2 border px-4 py-3 text-[10px] font-semibold tracking-[0.16em] uppercase transition sm:end-7 sm:bottom-7"
    >
      <MessageCircle className="size-4" strokeWidth={1.5} />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
