"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, Trash2, Loader2, ShieldCheck, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/storefront/empty-state";
import { useCartStore, selectSubtotal } from "@/stores/cart";
import { useCartReady } from "@/stores/cart-hydration";
import { useCartFreshness } from "@/stores/cart-freshness";
import { CartFreshnessBanner } from "@/components/cart/cart-freshness-banner";
import { cartLineKey } from "@/lib/cart-item";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/types/db";

/**
 * The bag page: review the pieces and step on to the dedicated checkout page
 * (`/checkout`) where the delivery form and the order live.
 */
export function CartView() {
  const locale = useLocale() as Locale;
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const ready = useCartReady();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const freshness = useCartFreshness();

  const isAr = locale === "ar";
  const count = items.reduce((s, i) => s + i.quantity, 0);

  if (!ready) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          <Loader2 className="text-ink size-6 animate-spin" />
          <p className="text-muted text-sm">{tc("loading")}</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-14">
        <h1 className="section-title mb-8 text-[2.1rem]">{t("title")}</h1>
        <EmptyState
          title={t("empty")}
          body={t("emptyBody")}
          action={
            <Button asChild>
              <Link href="/shop">{t("startShopping")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title text-[2.1rem]">{t("title")}</h1>
          <p className="text-muted mt-1 text-sm">{t("items", { count })}</p>
        </div>
        <button
          type="button"
          onClick={() => clear()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
        >
          <Trash2 className="size-3.5" />
          {t("clearCart")}
        </button>
      </div>

      {/* The bag is stored on this device and can be weeks old. Say so plainly
          instead of letting the customer discover it at checkout. */}
      <CartFreshnessBanner freshness={freshness} isAr={isAr} />

      <div className="space-y-3">
        {items.map((item) => {
          const key = cartLineKey(item);
          return (
            <div
              key={key}
              className="border-line flex gap-3 rounded-2xl border bg-white p-3 sm:gap-4 sm:p-4"
            >
              <div className="bg-pink-soft relative size-24 shrink-0 overflow-hidden rounded-xl sm:size-28">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={isAr ? item.nameAr : item.nameEn}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-ink line-clamp-2 text-sm font-semibold hover:text-teal-700 sm:text-base"
                  >
                    {isAr ? item.nameAr : item.nameEn}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(key)}
                    aria-label={t("remove")}
                    className="text-muted shrink-0 rounded-full p-1.5 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {(item.color || item.size) && (
                  <p className="text-muted text-[11px]">
                    {[item.color, item.size].filter(Boolean).join(" · ")}
                  </p>
                )}
                <p className="text-xs font-bold text-teal-700">
                  {formatPrice(item.price, locale)}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div className="border-line inline-flex items-center rounded-full border">
                    <button
                      type="button"
                      onClick={() => setQuantity(key, item.quantity - 1)}
                      className="text-ink hover:bg-paper/80 flex size-8 items-center justify-center rounded-full"
                      aria-label="-"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(key, item.quantity + 1)}
                      className="text-ink hover:bg-paper/80 flex size-8 items-center justify-center rounded-full"
                      aria-label="+"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="text-ink text-sm font-bold">
                    {formatPrice(item.price * item.quantity, locale)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step to the dedicated checkout page — delivery data and the order
          button live there now, one page of their own. */}
      <div className="border-line mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border bg-white p-4 sm:p-5">
        <div>
          <p className="text-muted text-[11px] tracking-[0.14em] uppercase">
            {t("subtotal")}
          </p>
          <p className="text-ink text-xl font-bold">{formatPrice(subtotal, locale)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="ghost">
            <Link href="/shop">
              <ArrowLeft className="size-4 rtl:-scale-x-100" />
              {t("continueShopping")}
            </Link>
          </Button>
          <Button asChild size="lg">
            <Link href="/checkout">{t("checkout")}</Link>
          </Button>
        </div>
      </div>

      <p className="border-line bg-paper text-muted mt-3 rounded-2xl border p-3 text-[11px] leading-relaxed">
        <ShieldCheck className="mb-1 inline size-3.5" /> {t("checkoutNote")}
      </p>
    </div>
  );
}
