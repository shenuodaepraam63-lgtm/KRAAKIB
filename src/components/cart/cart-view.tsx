"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  Minus,
  Plus,
  Trash2,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Check,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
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
import { EmptyState } from "@/components/storefront/empty-state";
import { useCartStore, selectSubtotal } from "@/stores/cart";
import { useCartReady } from "@/stores/cart-hydration";
import { cartLineKey } from "@/lib/cart-item";
import { requestCheckout } from "@/lib/checkout-client";
import { MESSAGES } from "@/lib/messages";
import { applyChanges, checkCartFreshness, type LineChange } from "@/lib/cart-sync";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import {
  GOVERNORATES,
  governorateByCode,
  normalizeEgyptianMobile,
} from "@/lib/egypt-regions";
import type { Locale } from "@/types/db";

interface CartViewProps {
  shippingFee: number;
  freeShippingThreshold: number;
  shippingNote: string;
  /** Per-governorate fees from the admin table; empty map → global fee. */
  governorateFees: Record<string, number>;
}

export function CartView({
  shippingFee,
  freeShippingThreshold,
  shippingNote,
  governorateFees,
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
  const [changes, setChanges] = useState<Record<string, LineChange>>({});
  const [checking, setChecking] = useState(false);
  const [catalogDown, setCatalogDown] = useState(false);
  const [applying, setApplying] = useState(false);
  const [govCode, setGovCode] = useState("");
  const [center, setCenter] = useState("");
  const [phone, setPhone] = useState("");
  const [phone2, setPhone2] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  /** Set once the order is on the admin board — shows the success screen. */
  const [placed, setPlaced] = useState<{ reference: string; total: number } | null>(
    null
  );

  const isAr = locale === "ar";
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const freeShipping = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;
  const selectedGov = govCode ? governorateByCode(govCode) : undefined;
  // Before a governorate is picked we show the flat default; once it is, the
  // owner's per-governorate rate takes over. Checkout re-reads the fee anyway.
  const govFee = govCode ? (governorateFees[govCode] ?? shippingFee) : shippingFee;
  const effectiveShipping = items.length === 0 || freeShipping ? 0 : govFee;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  // The bag is local storage and may be weeks old: check it against the
  // catalogue as soon as the page opens, without changing anything yet.
  useEffect(() => {
    if (!ready || items.length === 0) return;
    let cancelled = false;
    setChecking(true);
    checkCartFreshness(items)
      .then((result) => {
        if (cancelled) return;
        setChanges(result.changes);
        setCatalogDown(result.unavailable);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
    // Re-check when the shape of the bag changes, not on every keystroke.
  }, [ready, items.length, items.map((i) => i.productId).join(",")]);

  const changeList = Object.values(changes);
  const hasChanges = changeList.length > 0;
  const needsUpdate = changeList.some(
    (c) => c.status === "price_changed" || c.status === "stock"
  );

  function applyUpdate(resetQuantities: boolean) {
    setApplying(true);
    const next = applyChanges(items, changes);
    const removed = items.filter(
      (i) => !next.some((n) => cartLineKey(n) === cartLineKey(i))
    );
    // Replace the whole bag so removed lines disappear and prices update.
    useCartStore.setState({ items: next });
    removed.forEach((line) => removeItem(cartLineKey(line)));
    setChanges({});
    setApplying(false);
    if (resetQuantities) {
      toast.success(isAr ? "اتحدّثت الأسعار" : "Prices updated");
    }
  }

  async function handleCheckout() {
    if (items.length === 0) return;
    // Never send an order while the bag still holds a price we know is wrong.
    if (needsUpdate) {
      toast.error(
        isAr
          ? "في أسعار اتغيّرت — اضغطي «تحديث السلة» الأول."
          : 'A price changed — press "Update bag" first.'
      );
      return;
    }
    // The delivery form is part of the order: no governorate, no centre, no
    // phone, no address — no message to WhatsApp.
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
      setChanges({});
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

  function describeChange(change: LineChange, isAr: boolean) {
    const name = change.nameAr || change.nameEn || "";
    switch (change.status) {
      case "price_changed":
        return isAr
          ? `${name}: السعر بقى ${change.price} ج.م بدل اللي كان في سلتك.`
          : `${name}: the price is now EGP ${change.price}.`;
      case "stock":
        return isAr
          ? `${name}: المتاح ${change.maxQuantity} بس — هنقلّل الكمية.`
          : `${name}: only ${change.maxQuantity} left — quantity will be reduced.`;
      case "removed":
        return isAr
          ? `${name || "قطعة"}: بقت مش موجودة في المتجر.`
          : `${name || "An item"}: no longer in the shop.`;
      default:
        return isAr ? `${name}: مش متوفرة دلوقتي.` : `${name}: unavailable right now.`;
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
          <h1 className="display-md text-ink">{tch("placedTitle")}</h1>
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
    return (
      <div className="container-page py-14">
        <h1 className="display-md text-ink mb-8 uppercase">{t("title")}</h1>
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
          <h1 className="display-md text-ink uppercase">{t("title")}</h1>
          <p className="text-muted mt-1 text-sm">{t("items", { count })}</p>
        </div>
        <button
          type="button"
          onClick={() => clear()}
          className="text-teddy inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
        >
          <Trash2 className="size-3.5" />
          {t("clearCart")}
        </button>
      </div>

      {/* The bag is stored on this device and can be weeks old. Say so plainly
          instead of letting the customer discover it at checkout. */}
      {hasChanges && (
        <div
          role="status"
          className="mb-6 border border-amber-300 bg-amber-50 p-4 text-amber-900"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {isAr
                  ? "في حاجات في سلتك اتغيّرت من آخر مرة"
                  : "Some pieces in your bag changed"}
              </p>
              <ul className="mt-2 space-y-1 text-[12px] leading-relaxed">
                {changeList.map((change, index) => (
                  <li key={index}>{describeChange(change, isAr)}</li>
                ))}
              </ul>
              {needsUpdate ? (
                <p className="mt-2 text-[12px] font-medium">
                  {isAr
                    ? "لازم تضغطي تحديث قبل الإرسال — مش هنبعت طلب بسعر قديم."
                    : "Press update before sending — we will not send an order at an old price."}
                </p>
              ) : (
                <p className="mt-2 text-[12px] font-medium">
                  {isAr
                    ? "القطع اللي مش متوفرة هتتشال لما تحدّثي السلة."
                    : "Unavailable pieces will be removed when you update."}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => applyUpdate(true)} disabled={applying}>
                  <RefreshCw className="size-3.5" />
                  {isAr ? "تحديث السلة" : "Update bag"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {catalogDown && (
        <div
          role="status"
          className="border-line bg-cream/60 text-muted mb-6 border p-4 text-[12px] leading-relaxed"
        >
          {isAr
            ? "مش قادرين نتأكد من الأسعار والتوفّر دلوقتي. ممكن تكمّلي، وهنأكد السعر النهائي معاكي على الموبايل."
            : "We cannot confirm prices or availability right now. You can continue; we'll confirm the final price by phone."}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <div className="space-y-3">
          {items.map((item) => {
            const key = cartLineKey(item);
            return (
              <div
                key={key}
                className="border-line flex gap-3 border bg-white p-3 sm:gap-4 sm:p-4"
              >
                <div className="relative size-24 shrink-0 overflow-hidden rounded-none bg-[#f1ede4] sm:size-28">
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
                  <p className="text-teddy text-xs font-semibold">
                    {formatPrice(item.price, locale)}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <div className="border-line inline-flex items-center rounded-full border">
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        className="text-ink flex size-8 items-center justify-center rounded-full hover:bg-paper/80"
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
                        className="text-ink flex size-8 items-center justify-center rounded-full hover:bg-paper/80"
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

          {/* Delivery data: where it goes and how to reach the customer.
              Everything here lands on the admin orders page. */}
          <div className="space-y-3 pt-2">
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
        </div>

        <aside className="border-line h-fit space-y-4 rounded-none border bg-white p-5 lg:sticky lg:top-28">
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

          {!govCode && (
            <p className="text-muted text-[11px]">{tch("pickFeeHint")}</p>
          )}

          {freeShippingThreshold > 0 && !freeShipping && (
            <p className="text-ink bg-gold-tint px-3 py-2 text-[11px] font-medium">
              {t("freeShippingHint", { amount: formatPrice(remaining, locale) })}
            </p>
          )}

          {items.length > 0 && (
            <details className="border-line group border">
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
          )}

          <Button
            onClick={handleCheckout}
            disabled={loading}
            size="lg"
            className="w-full"
            variant="solid"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            {loading ? tch("opening") : t("checkout")}
          </Button>

          <p className="border-line bg-paper text-muted border p-3 text-[11px] leading-relaxed">
            <ShieldCheck className="mb-1 inline size-3.5" /> {t("checkoutNote")}
          </p>

          <p className="text-muted flex items-start gap-1.5 text-[11px]">
            <Truck className="text-teddy mt-0.5 size-3.5 shrink-0" />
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
