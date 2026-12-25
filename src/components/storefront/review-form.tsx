"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const PHONE_RE = /^01[0125]\d{8}$/;
const MAX = 500;
const MIN = 10;

/**
 * Customer review form shown inside the homepage reviews section.
 * Submissions go to /api/reviews as `pending` — an admin publishes them
 * before they appear in the carousel. The phone is stored server-side only.
 */
export function ReviewForm({ locale }: { locale: string }) {
  const t = useTranslations("reviews");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const phoneOk = PHONE_RE.test(phone.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending || done) return;
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError(t("errorRequired"));
      return;
    }
    if (!phoneOk) {
      setError(t("errorPhone"));
      return;
    }
    if (rating < 1 || rating > 5) {
      setError(t("errorRate"));
      return;
    }
    const body = message.trim();
    if (body.length < MIN || body.length > MAX) {
      setError(t("errorLength"));
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-locale": locale },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          rating,
          message: body,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setDone(true);
    } catch {
      setError(t("errorSend"));
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <p
        role="status"
        className="border-cream/20 text-cream inline-flex items-center gap-2 border border-dashed px-5 py-4 text-[13px]"
      >
        {t("success")}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-cream/40 text-cream hover:bg-cream/10 inline-flex h-11 items-center justify-center rounded-full border px-7 text-[11px] font-semibold tracking-[0.18em] uppercase transition"
      >
        {t("cta")}
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="border-cream/15 bg-cream/5 max-w-2xl rounded-2xl border p-5 md:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="review-name"
            className="text-cream/70 block text-[11px] tracking-[0.14em] uppercase"
          >
            {t("name")}
          </label>
          <input
            id="review-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="border-cream/25 text-cream placeholder:text-cream/35 focus:border-turquoise h-11 w-full rounded-full border bg-teal-950/50 px-4 text-sm outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="review-phone"
            className="text-cream/70 block text-[11px] tracking-[0.14em] uppercase"
          >
            {t("phone")}
          </label>
          <input
            id="review-phone"
            type="tel"
            dir="ltr"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={20}
            placeholder="01xxxxxxxxx"
            className="border-cream/25 text-cream placeholder:text-cream/35 focus:border-turquoise h-11 w-full rounded-full border bg-teal-950/50 px-4 text-sm outline-none"
          />
          <p className="text-cream/45 text-[10.5px]">{t("phoneHint")}</p>
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="text-cream/70 mb-1.5 text-[11px] tracking-[0.14em] uppercase">
          {t("rating")}
        </legend>
        <div className="flex gap-1" role="radiogroup" aria-label={t("rating")}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n}`}
              onClick={() => setRating(n)}
              className="transition hover:scale-110"
            >
              <Star
                className={cn(
                  "size-6",
                  n <= rating ? "text-turquoise fill-turquoise" : "text-cream/30"
                )}
                strokeWidth={1.5}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="review-message"
            className="text-cream/70 block text-[11px] tracking-[0.14em] uppercase"
          >
            {t("message")}
          </label>
          <span
            className={cn(
              "text-[10.5px] tabular-nums",
              message.length > MAX ? "text-red-400" : "text-cream/45"
            )}
            aria-hidden
          >
            {message.length}/{MAX}
          </span>
        </div>
        <textarea
          id="review-message"
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
          rows={4}
          maxLength={MAX}
          placeholder={t("placeholder")}
          className="border-cream/25 text-cream placeholder:text-cream/35 focus:border-turquoise w-full resize-none rounded-2xl border bg-teal-950/50 px-4 py-3 text-sm leading-relaxed outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[12px] text-red-400">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={sending}
          className="bg-cream inline-flex h-11 items-center justify-center gap-2 rounded-full px-7 text-[11px] font-semibold tracking-[0.18em] text-teal-900 uppercase transition hover:bg-white disabled:opacity-60"
        >
          {sending && <Loader2 className="size-3.5 animate-spin" />}
          {t("submit")}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-cream/60 hover:text-cream text-[11px] tracking-[0.14em] uppercase transition"
        >
          {t("cancel")}
        </button>
      </div>
    </form>
  );
}
