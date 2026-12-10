"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, Trash2, Loader2, ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/storefront/empty-state";
import { useCartStore, selectSubtotal } from "@/stores/cart";
import { useCartReady } from "@/stores/cart-hydration";
import { cartLineKey } from "@/lib/cart-item";
import { requestCheckout } from "@/lib/checkout-client";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/types/db";

interface CartViewProps {
  shippingFee: number;
  freeShippingThreshold: number;
  shippingNote: string;
}

export function CartView({
  shippingFee,
  freeShippingThreshold,
  shippingNote,
}: CartViewProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const tch = useTranslations("checkout");
  const ready = useCartReady();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const isAr = locale === "ar";
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const freeShipping = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;
  const effectiveShipping = items.length === 0 || freeShipping ? 0 : shippingFee;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  async function handleCheckout() {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const data = await requestCheckout(items, locale, note);
      if (data.adjusted?.length) {
        const lines = items.filter((i) => data.adjusted.includes(i.slug));
        lines.forEach((line) => removeItem(cartLineKey(line)));
        toast.warning(
          isAr
            ? "بعض القطع مش متوفرة واتشالت من الطلب."
            : "Some pieces became unavailable and were removed."
        );
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
      toast.success(isAr ? "رسالتك جاهزة على واتساب" : "Your WhatsApp message is ready", {
        description: tch("disclaimer"),
        duration: 8000,
      });
    } catch (error) {
      const message = (error as Error).message;
      toast.error(
        message === "UNAVAILABLE"
          ? isAr
            ? "القطع اللي في سلتك مش متوفرة دلوقتي."
            : "The pieces in your cart are unavailable."
          : tch("error")
      );
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          <Loader2 className="size-6 animate-spin text-teal-800" />
          <p className="text-sm text-muted">{tc("loading")}</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-14">
        <h1 className="mb-8 text-3xl text-teal-900 sm:text-4xl">{t("title")}</h1>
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
          <h1 className="text-3xl text-teal-900 sm:text-4xl">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("items", { count })}</p>
        </div>
        <button
          type="button"
          onClick={() => clear()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teddy hover:underline"
        >
          <Trash2 className="size-3.5" />
          {t("clearCart")}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <div className="space-y-3">
          {items.map((item) => {
            const key = cartLineKey(item);
            return (
              <div
                key={key}
                className="flex gap-3 rounded-card border border-line bg-white p-3 shadow-card sm:gap-4 sm:p-4"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-cream sm:size-28">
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
                      className="line-clamp-2 text-sm font-semibold text-teal-900 hover:text-teal-700 sm:text-base"
                    >
                      {isAr ? item.nameAr : item.nameEn}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(key)}
                      aria-label={t("remove")}
                      className="shrink-0 rounded-full p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  {(item.color || item.size) && (
                    <p className="text-[11px] text-muted">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="text-xs font-semibold text-teddy">
                    {formatPrice(item.price, locale)}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border border-line">
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        className="flex size-8 items-center justify-center rounded-full text-teal-900 hover:bg-cream"
                        aria-label="-"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        className="flex size-8 items-center justify-center rounded-full text-teal-900 hover:bg-cream"
                        aria-label="+"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-teal-900">
                      {formatPrice(item.price * item.quantity, locale)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <label
              htmlFor="order-notes"
              className="mb-1.5 block text-xs font-semibold text-teal-900"
            >
              {t("notes")}
            </label>
            <Textarea
              id="order-notes"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 600))}
              placeholder={t("notesPlaceholder")}
              maxLength={600}
            />
          </div>
        </div>

        <aside className="h-fit space-y-4 rounded-card border border-line bg-white p-5 shadow-card lg:sticky lg:top-28">
          <h2 className="text-xl text-teal-900">{tch("summary")}</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <dt>{t("subtotal")}</dt>
              <dd className="font-semibold text-teal-900">{formatPrice(subtotal, locale)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>{t("shipping")}</dt>
              <dd className="font-semibold text-teal-900">
                {freeShipping || effectiveShipping === 0
                  ? t("freeShipping")
                  : formatPrice(effectiveShipping, locale)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base">
              <dt className="font-bold text-teal-900">{t("total")}</dt>
              <dd className="font-bold text-teal-900">
                {formatPrice(subtotal + effectiveShipping, locale)}
              </dd>
            </div>
          </dl>

          {freeShippingThreshold > 0 && !freeShipping && (
            <p className="rounded-xl bg-cream px-3 py-2 text-[11px] font-medium text-teal-900">
              {t("freeShippingHint", { amount: formatPrice(remaining, locale) })}
            </p>
          )}

          <Button
            onClick={handleCheckout}
            disabled={loading}
            size="lg"
            className="w-full"
            variant="accent"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? tch("opening") : t("checkout")}
          </Button>

          <p className="rounded-xl bg-teal-900/5 p-3 text-[11px] leading-relaxed text-teal-900/80">
            <ShieldCheck className="mb-1 inline size-3.5" /> {t("checkoutNote")}
          </p>

          <p className="flex items-start gap-1.5 text-[11px] text-muted">
            <Truck className="mt-0.5 size-3.5 shrink-0 text-teddy" />
            {shippingNote}
          </p>

          <Button asChild variant="ghost" className="w-full">
            <Link href="/shop">
              <ArrowLeft className="size-4 rtl:-scale-x-100" />
              {t("continueShopping")}
            </Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
