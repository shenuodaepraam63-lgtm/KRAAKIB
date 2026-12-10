"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Health {
  ok: boolean;
  checks: Record<string, unknown>;
  supabase_reachable: boolean | null;
  reason: string | null;
}

const LABELS: Record<string, string> = {
  supabase_url_set: "رابط Supabase موجود",
  supabase_url_looks_like_project: "الرابط بالشكل الصحيح (https://<ref>.supabase.co)",
  publishable_key_set: "المفتاح العام موجود",
  secret_key_set: "المفتاح السري موجود (سيرفر فقط)",
  site_url: "رابط الموقع",
  admin_emails: "إيميلات الإدارة المصرح لها",
};

export function HealthCheck() {
  const [state, setState] = useState<Health | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      setState((await res.json()) as Health);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button variant="outline" onClick={run} disabled={loading}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : "تشغيل الفحص"}
      </Button>

      {state && (
        <div className="border-line bg-cream/40 space-y-2 rounded-xl border p-3">
          <p
            className={`flex items-center gap-2 text-[12.5px] font-semibold ${
              state.ok ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {state.ok ? (
              <ShieldCheck className="size-4" />
            ) : (
              <ShieldAlert className="size-4" />
            )}
            {state.ok
              ? "السيرفر متصل بـ Supabase وكل الإعدادات سليمة"
              : `فيه مشكلة — ${state.reason ?? "إعدادات ناقصة"}`}
          </p>
          <ul className="space-y-1 text-[11.5px]">
            {Object.entries(state.checks).map(([key, value]) => {
              const bad = value === false;
              return (
                <li key={key} className="flex items-center justify-between gap-3">
                  <span className="text-muted">{LABELS[key] ?? key}</span>
                  <span
                    className={bad ? "font-semibold text-red-600" : "text-ink"}
                    dir="ltr"
                  >
                    {Array.isArray(value)
                      ? value.join(", ")
                      : typeof value === "boolean"
                        ? value
                          ? "✓"
                          : "✗"
                        : String(value ?? "—")}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
