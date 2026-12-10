"use client";

import { useLocale } from "next-intl";
import { MessageCircle, Truck } from "lucide-react";
import { reportWhatsappClick } from "@/lib/whatsapp-click";

export function WhatsAppFab({ number, label }: { number: string; label: string }) {
  const locale = useLocale();
  const message =
    locale === "ar"
      ? "مرحباً كراكيب! عايزة أستفسر عن منتج 🧸"
      : "Hi Karakeeb! I'd like to ask about a product 🧸";

  return (
    <a
      href={`https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      onClick={() => reportWhatsappClick("fab")}
      className="group fixed end-4 bottom-4 z-30 flex items-center gap-0 rounded-full bg-[#25d366] px-3.5 py-3.5 text-white shadow-[0_14px_34px_-12px_rgba(37,211,102,0.75)] transition-all duration-300 hover:gap-2.5 hover:bg-[#1fbe5b] hover:pe-5 sm:end-6 sm:bottom-6"
    >
      <MessageCircle className="size-5 shrink-0" strokeWidth={1.8} />

      {/* The label only unrolls on hover/focus, so it never covers content on
          a phone but still explains itself on a desktop. */}
      <span className="max-w-0 overflow-hidden text-[11px] font-bold tracking-[0.14em] whitespace-nowrap uppercase transition-all duration-300 group-hover:max-w-[14rem] group-focus-visible:max-w-[14rem]">
        {label}
      </span>

      {/* Shipping cue, desktop only. */}
      <span className="ms-1 hidden items-center gap-1 border-s border-white/30 ps-2.5 text-[10px] font-medium tracking-wide opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:flex">
        <Truck className="size-3.5" />
        {locale === "ar" ? "شحن لكل مصر" : "Ships all Egypt"}
      </span>
    </a>
  );
}
