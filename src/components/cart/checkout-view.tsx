"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  Minus,
  Plus,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Truck,
  Check,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCartStore, selectSubtotal } from "@/stores/cart";
import { useCartReady } from "@/stores/cart-hydration";
import { useCartFreshness } from "@/stores/cart-freshness";
import { CartFreshnessBanner } from "@/components/cart/cart-freshness-banner";
import { cartLineKey } from "@/lib/cart-item";
import { requestCheckout } from "@/lib/checkout-client";
import { MESSAGES } from "@/lib/messages";
import { formatPrice } from "@/lib/utils";
import {
  GOVERNORATES,
  governorateByCode,
  normalizeEgyptianMobile,
} from "@/lib/egypt-regions";
import type { Locale } from "@/types/db";

interface CheckoutViewProps {
  shippingFee: number;
  freeShippingThreshold: number;
  shippingNote: string;
  /** Per-governorate fees from the admin table; empty map → global fee. */
  governorateFees: Record<string, number>;
}

/**
 * The dedicated checkout page: order summary, delivery form and the place
 * order button — a page of its own instead of a form folded into the cart.
 */
export function CheckoutView({
  shippingFee,
  freeShippingThreshold,
  shippingNote,
  governorateFees,
}: CheckoutViewProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const t = useTranslations("cart");
  const tc = useTranslations("common");
  const tch = useTranslations("checkout");
  const ready = useCartReady();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const freshness = useCartFreshness();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [govCode, setGovCode] = useState("");
  const [center, setCenter] = useState("");
  const [phone, setPhone] = useState("");
  const [phone2, setPhone2] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  /** Set once the order is on the admin board — shows the success screen. */
  const [placed, setPlaced] = useState<{ reference: string; total: number } | null>(null);

  const isAr = locale === "ar";
  const freeShipping = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;
  const selectedGov = govCode ? governorateByCode(govCode) : undefined;
  // Before a governorate is picked we show the flat default; once it is, the
  // owner's per-governorate rate takes over. The server re-reads the fee anyway.
  const govFee = govCode ? (governorateFees[govCode] ?? shippingFee) : shippingFee;
  const effectiveShipping = items.length === 0 || freeShipping ? 0 : govFee;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  // Nothing to check out without a bag — send the visitor back to it. The
  // placed screen wins: the bag is cleared on success and must not bounce.
  useEffect(() => {
    if (!ready || placed || items.length > 0) return;
    router.replace("/cart");
  }, [ready, placed, items.length, router]);

  async function handleCheckout() {
    if (items.length === 0) return;
    // Never send an order while the bag still holds a price we know is wrong.
    if (freshness.needsUpdate) {
      toast.error(
        isAr
          ? "في أسعار اتغيّرت — اضغطي «تحديث السلة» الأول."
          : 'A price changed — press "Update bag" first.'
      );
      return;
    }
    // The delivery form is part of the order: no governorate, no centre, no
    // phone, no address — no order.
    if (!govCode) {
      toast.error(tch("errGovernorate"));
      return;
    }
    if (!center) {
      toast.error(tch("errCenter"));
      return;
    }
    if (!normalizeEgyptianMobile(phone)) {
      toast.error(tch("errPhone"));
      return;
    }
    if (phone2.trim() && !normalizeEgyptianMobile(phone2)) {
      toast.error(tch("errPhone"));
      return;
    }
    if (addressDetails.trim().length < 8) {
      toast.error(tch("errAddress"));
      return;
    }
    setLoading(true);
    try {
      const data = await requestCheckout(
        items,
        locale,
        {
          phone,
          phone2: phone2.trim() || undefined,
          governorate: govCode,
          center,
          addressDetails,
        },
        note
      );
      if (data.rateLimitRemaining !== undefined && data.rateLimitRemaining <= 2) {
        toast.warning(
          isAr
            ? `تنبيه: متبقي ${data.rateLimitRemaining} ${data.rateLimitRemaining === 1 ? "محاولة" : "محاولتين"} لإتمام الطلب خلال دقيقتين.`
            : `Heads up: ${data.rateLimitRemaining} checkout attempt${data.rateLimitRemaining === 1 ? "" : "s"} left in this 2-minute window.`,
          { duration: 7000 }
        );
      }
      if (data.adjusted?.length) {
        const lines = items.filter((i) => data.adjusted.includes(i.slug));
        lines.forEach((line) => removeItem(cartLineKey(line)));
        toast.warning(
          isAr
            ? "بعض القطع مش متوفرة واتشالت من الطلب."
            : "Some pieces became unavailable and were removed."
        );
      }
      // The order lives on the admin board now — the bag has done its job.
      clear();
      setPlaced({
        reference: data.reference,
        total: data.subtotal + data.shippingFee,
      });
      toast.success(isAr ? "تم تسجيل طلبك ✓" : "Order placed ✓", {
        description: tch("disclaimer"),
        duration: 8000,
      });
    } catch (error) {
      // requestCheckout always throws with a sentence already written for the
      // visitor (see lib/messages.ts) — never a raw status code.
      const message =
        error instanceof Error && error.message
          ? error.message
          : MESSAGES.SERVER_ERROR[locale];
      toast.error(message, { duration: 9000 });
    } finally {
      setLoading(false);
    }
  }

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

  // Order placed: the bag is cleared, so this must win over the empty state.
  if (placed) {
    return (
      <div className="container-page py-16">
        <div className="border-line mx-auto max-w-md space-y-4 rounded-2xl border bg-white p-8 text-center">
          <CheckCircle2 className="mx-auto size-11 text-emerald-600" />
          <h1 className="section-title text-[2rem]">{tch("placedTitle")}</h1>
          <p className="text-muted mx-auto max-w-sm text-sm leading-relaxed">
            {tch("placedBody")}
          </p>
          <p className="text-ink bg-paper border-line rounded-xl border px-4 py-3 text-sm">
            {tch("orderReference")}:{" "}
            <span dir="ltr" className="font-mono text-base font-bold">
              {placed.reference}
            </span>
          </p>
          <p className="text-ink text-sm font-semibold">
            {tch("placedTotal")}: {formatPrice(placed.total, locale)} ·{" "}
            {isAr ? "الدفع عند الاستلام" : "Cash on delivery"}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild size="lg" variant="solid">
              <Link href="/shop">{t("startShopping")}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">{isAr ? "الصفحة الرئيسية" : "Home"}</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    // Redirect effect above handles this — render a quiet placeholder meanwhile.
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          <Loader2 className="text-ink size-6 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title text-[2.1rem]">{tch("pageTitle")}</h1>
          <p className="text-muted mt-1 text-sm">{tch("pageSubtitle")}</p>
        </div>
        <Link
          href="/cart"
          className="text-muted hover:text-ink inline-flex items-center gap-1.5 text-xs font-semibold transition"
        >
          <ArrowRight className="size-3.5 rtl:-scale-x-100" />
          {t("backToCart")}
        </Link>
      </div>

      <CartFreshnessBanner freshness={freshness} isAr={isAr} />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <div className="space-y-3">
          {/* Compact, read-only bag — quantities are edited back in the cart. */}
          <div className="border-line divide-line divide-y overflow-hidden rounded-2xl border bg-white">
            {items.map((item) => {
              const key = cartLineKey(item);
              return (
                <div key={key} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                  <div className="bg-pink-soft relative size-16 shrink-0 overflow-hidden rounded-xl sm:size-20">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={isAr ? item.nameAr : item.nameEn}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                    <p className="text-ink line-clamp-2 text-sm font-semibold">
                      {isAr ? item.nameAr : item.nameEn}
                    </p>
                    {(item.color || item.size) && (
                      <p className="text-muted text-[11px]">
                        {[item.color, item.size].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <p className="text-muted text-[11.5px]">
                      <span className="text-ink inline-flex items-center gap-1 font-medium">
                        <Minus className="size-3" /> {item.quantity}{" "}
                        <Plus className="size-3" />
                      </span>{" "}
                      × {formatPrice(item.price, locale)}
                    </p>
                  </div>
                  <span className="text-ink self-center text-sm font-bold">
                    {formatPrice(item.price * item.quantity, locale)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Delivery data: where it goes and how to reach the customer.
              Everything here lands on the admin orders page. A real <form>
              so Enter submits and the action sits with the fields. */}
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void handleCheckout();
            }}
            className="space-y-3 pt-2"
          >
            <h2 className="text-ink text-sm font-bold tracking-wide uppercase">
              {tch("deliveryTitle")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label
                  htmlFor="delivery-gov"
                  className="text-ink mb-1.5 block text-xs font-semibold"
                >
                  {tch("governorate")}
                </Label>
                <Select
                  value={govCode || undefined}
                  onValueChange={(v) => {
                    setGovCode(v);
                    setCenter("");
                  }}
                >
                  <SelectTrigger id="delivery-gov">
                    <SelectValue placeholder={tch("selectGovernorate")} />
                  </SelectTrigger>
                  <SelectContent>
                    {GOVERNORATES.map((g) => (
                      <SelectItem key={g.code} value={g.code}>
                        {isAr ? g.nameAr : g.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="delivery-center"
                  className="text-ink mb-1.5 block text-xs font-semibold"
                >
                  {tch("center")}
                </Label>
                <Select
                  value={center || undefined}
                  onValueChange={setCenter}
                  disabled={!selectedGov}
                >
                  <SelectTrigger id="delivery-center">
                    <SelectValue
                      placeholder={
                        selectedGov ? tch("selectCenter") : tch("selectGovernorate")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedGov?.centers.map((c) => {
                      const label = isAr ? c.nameAr : c.nameEn;
                      return (
                        <SelectItem key={c.nameAr} value={label}>
                          {label}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="delivery-phone"
                  className="text-ink mb-1.5 block text-xs font-semibold"
                >
                  {tch("phone")}
                </Label>
                <Input
                  id="delivery-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="01xxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.slice(0, 20))}
                />
              </div>
              <div>
                <Label
                  htmlFor="delivery-phone2"
                  className="text-ink mb-1.5 block text-xs font-semibold"
                >
                  {tch("phone2")}
                </Label>
                <Input
                  id="delivery-phone2"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="01xxxxxxxxx"
                  value={phone2}
                  onChange={(e) => setPhone2(e.target.value.slice(0, 20))}
                />
              </div>
            </div>
            <div>
              <Label
                htmlFor="delivery-address"
                className="text-ink mb-1.5 block text-xs font-semibold"
              >
                {tch("address")}
              </Label>
              <Textarea
                id="delivery-address"
                value={addressDetails}
                onChange={(e) => setAddressDetails(e.target.value.slice(0, 600))}
                placeholder={tch("addressPlaceholder")}
                maxLength={600}
              />
            </div>

            <div className="pt-2">
              <label
                htmlFor="order-notes"
                className="text-ink mb-1.5 block text-xs font-semibold"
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

            <Button
              type="submit"
              size="lg"
              variant="default"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}
              {loading ? tch("opening") : t("checkout")}
            </Button>
          </form>
        </div>

        <aside className="border-line h-fit space-y-4 rounded-2xl border bg-white p-5 shadow-[0_40px_80px_-70px_rgba(42,15,27,0.6)] lg:sticky lg:top-28">
          <h2 className="text-ink text-xl">{tch("summary")}</h2>
          <dl className="space-y-2 text-sm">
            <div className="text-muted flex justify-between">
              <dt>{t("subtotal")}</dt>
              <dd className="text-ink font-semibold">{formatPrice(subtotal, locale)}</dd>
            </div>
            <div className="text-muted flex justify-between">
              <dt>{t("shipping")}</dt>
              <dd className="text-ink font-semibold">
                {freeShipping || effectiveShipping === 0
                  ? t("freeShipping")
                  : formatPrice(effectiveShipping, locale)}
              </dd>
            </div>
            <div className="border-line flex justify-between border-t pt-2 text-base">
              <dt className="text-ink font-bold">{t("total")}</dt>
              <dd className="text-ink font-bold">
                {formatPrice(subtotal + effectiveShipping, locale)}
              </dd>
            </div>
          </dl>

          {!govCode && <p className="text-muted text-[11px]">{tch("pickFeeHint")}</p>}

          {freeShippingThreshold > 0 && !freeShipping && (
            <p className="bg-gold-tint rounded-xl px-3 py-2 text-[11px] font-medium text-teal-800">
              {t("freeShippingHint", { amount: formatPrice(remaining, locale) })}
            </p>
          )}

          <details className="border-line group overflow-hidden rounded-xl border">
            <summary className="text-ink flex cursor-pointer items-center justify-between px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase">
              {isAr ? "ملخص الطلب" : "Order summary"}
              <ChevronDown className="size-3.5 transition group-open:rotate-180" />
            </summary>
            <ul className="border-line text-muted space-y-1 border-t px-3 py-2.5 text-[11.5px]">
              {items.map((line) => (
                <li key={cartLineKey(line)} className="flex justify-between gap-2">
                  <span className="truncate">
                    {isAr ? line.nameAr : line.nameEn} × {line.quantity}
                  </span>
                  <span className="text-ink shrink-0 font-medium">
                    {formatPrice(line.price * line.quantity, locale)}
                  </span>
                </li>
              ))}
              {selectedGov && center && (
                <li className="text-muted">
                  {isAr ? selectedGov.nameAr : selectedGov.nameEn} · {center}
                </li>
              )}
              {phone.trim() && (
                <li className="text-muted" dir="ltr">
                  {normalizeEgyptianMobile(phone) ?? phone}
                </li>
              )}
              {note.trim() && (
                <li className="text-muted pt-1 italic">“{note.trim().slice(0, 80)}”</li>
              )}
            </ul>
          </details>

          <Button
            onClick={handleCheckout}
            disabled={loading}
            size="lg"
            className="w-full"
            variant="default"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            {loading ? tch("opening") : t("checkout")}
          </Button>

          <p className="border-line bg-paper text-muted rounded-xl border p-3 text-[11px] leading-relaxed">
            <ShieldCheck className="mb-1 inline size-3.5" /> {t("checkoutNote")}
          </p>

          <p className="text-muted flex items-start gap-1.5 text-[11px]">
            <Truck className="mt-0.5 size-3.5 shrink-0 text-teal-700" />
            {shippingNote}
          </p>
        </aside>
      </div>
    </div>
  );
}
