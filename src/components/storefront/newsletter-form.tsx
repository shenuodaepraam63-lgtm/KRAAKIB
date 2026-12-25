"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Loader2 } from "lucide-react";
import { MESSAGES } from "@/lib/messages";

/**
 * Actually subscribes.
 *
 * It previously flipped to "done" without sending anything, so the customer
 * was told they were on a list that did not exist. Now the address is stored,
 * and a failure says so instead of pretending.
 */
export function NewsletterForm({
  placeholder,
  cta,
  note,
  successLabel,
}: {
  placeholder: string;
  cta: string;
  note: string;
  successLabel: string;
}) {
  const locale = useLocale() as "ar" | "en";
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (done) {
    return (
      <p className="border-line-strong bg-paper text-ink rounded-full border px-4 py-3 text-[12px] font-medium">
        {successLabel}
      </p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError(MESSAGES.INVALID_EMAIL[locale]);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, source: "footer" }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message ?? MESSAGES.SUBSCRIBE_FAILED[locale]);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : MESSAGES.SUBSCRIBE_FAILED[locale]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="border-ink/20 bg-paper flex overflow-hidden rounded-full border">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          placeholder={placeholder}
          dir={locale === "ar" ? "rtl" : "ltr"}
          className="text-ink placeholder:text-muted min-w-0 flex-1 bg-transparent px-5 py-3 text-[13px] outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="text-cream shrink-0 bg-teal-700 px-6 text-[10px] font-semibold tracking-[0.18em] uppercase transition hover:bg-teal-800 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : cta}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-[11px] font-medium text-red-700">
          {error}
        </p>
      ) : (
        <p className="text-muted text-[11px] leading-relaxed">{note}</p>
      )}
    </form>
  );
}
