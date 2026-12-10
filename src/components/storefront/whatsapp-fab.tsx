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
      className="fixed bottom-5 end-5 z-30 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lift transition hover:scale-105 sm:bottom-7 sm:end-7"
    >
      <MessageCircle className="size-5" />
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
