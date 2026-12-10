"use client";

import { useState } from "react";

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
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="border-line-strong bg-paper text-ink border px-4 py-3 text-[12px] font-medium">
        {successLabel}
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!email.includes("@")) return;
        setDone(true);
      }}
      className="space-y-2"
    >
      <div className="border-ink/30 bg-paper flex border">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          className="text-ink placeholder:text-muted h-12 w-full bg-transparent px-4 text-[13px] outline-none"
        />
        <button
          type="submit"
          className="bg-ink text-paper shrink-0 px-6 text-[10px] font-semibold tracking-[0.2em] uppercase transition hover:bg-teal-900"
        >
          {cta}
        </button>
      </div>
      <p className="text-muted text-[10.5px]">{note}</p>
    </form>
  );
}
