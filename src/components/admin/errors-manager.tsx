"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Loader2, RotateCcw, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { readApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

export interface ErrorReport {
  id: string;
  reference: string;
  kind: string | null;
  message: string | null;
  stack: string | null;
  digest: string | null;
  route: string | null;
  method: string | null;
  status_code: number | null;
  locale: string | null;
  user_agent: string | null;
  resolved: boolean;
  created_at: string;
}

const AR_DATE = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short",
});

function when(iso: string) {
  try {
    return AR_DATE.format(new Date(iso));
  } catch {
    return iso;
  }
}

/** Turns a database/browser string into something the owner can act on. */
function humanise(report: ErrorReport) {
  const raw = report.message ?? "";
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|network/i.test(raw))
    return "معرفناش نوصل لخدمة خارجية (قاعدة البيانات أو خدمة الدخول).";
  if (/invalid api key|jwt|unauthorized/i.test(raw))
    return "مفتاح أو جلسة الدخول باظت — محتاجة مراجعة في إعدادات السيرفر.";
  if (/duplicate key|unique constraint/i.test(raw))
    return "بيانات مكرّرة في قاعدة البيانات منعت العملية.";
  if (/relation .* does not exist|column .* does not exist/i.test(raw))
    return "فيه جدول أو خانة ناقصة في قاعدة البيانات.";
  if (/timeout|timed out/i.test(raw)) return "العملية خدت وقت أطول من المسموح.";
  return raw || "خطأ غير متوقع بدون نص.";
}

export function ErrorsManager({
  initial,
  loadError,
}: {
  initial: ErrorReport[];
  loadError?: string | null;
}) {
  const router = useRouter();
  const [reports, setReports] = useState(initial);
  const [showResolved, setShowResolved] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const visible = showResolved ? reports : reports.filter((r) => !r.resolved);
  const openCount = reports.filter((r) => !r.resolved).length;

  async function toggle(report: ErrorReport) {
    setBusy(report.id);
    try {
      const res = await fetch(`/api/admin/errors/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolved: !report.resolved }),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      setReports((list) =>
        list.map((r) => (r.id === report.id ? { ...r, resolved: !r.resolved } : r))
      );
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function copy(report: ErrorReport) {
    try {
      await navigator.clipboard.writeText(
        [
          `المرجع: ${report.reference}`,
          `المسار: ${report.method ?? ""} ${report.route ?? "—"}`,
          `الوقت: ${when(report.created_at)}`,
          `الرسالة: ${report.message ?? "—"}`,
        ].join("\n")
      );
      toast.success("تم النسخ");
    } catch {
      toast.error("المتصفح منع النسخ — اعملي تحديد يدوي.");
    }
  }

  if (loadError) {
    // The banner above already explains the failure — don't also claim "no errors".
    return null;
  }

  if (reports.length === 0) {
    return (
      <div className="border-line bg-cream/60 rounded-2xl border p-8 text-center">
        <Check className="text-gold mx-auto size-6" />
        <p className="text-ink mt-3 text-sm font-medium">مفيش أخطاء مسجّلة.</p>
        <p className="text-muted mt-1 text-xs">
          أي مشكلة حقيقية في الموقع بتظهر هنا لوحدها، ومعاها رقم مرجعي.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted text-xs">
          {openCount > 0
            ? `${openCount} مشكلة لسه مفتوحة من ${reports.length}.`
            : "كل المشاكل المسجّلة اتظبطت."}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowResolved((v) => !v)}
        >
          {showResolved ? "إخفاء اللي اتظبط" : "إظهار اللي اتظبط"}
        </Button>
      </div>

      {visible.length === 0 && (
        <p className="text-muted border-line rounded-xl border bg-white/60 p-4 text-xs">
          مفيش مشاكل مفتوحة — دوسي «إظهار اللي اتظبط» لو عايزة تشوفي القديم.
        </p>
      )}

      <ul className="space-y-3">
        {visible.map((report) => (
          <li
            key={report.id}
            className={cn(
              "rounded-2xl border p-4",
              report.resolved
                ? "border-line bg-white/50"
                : "border-amber-200 bg-amber-50/50"
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-ink font-mono text-xs font-semibold">
                    {report.reference}
                  </span>
                  {report.status_code && (
                    <span className="text-muted border-line rounded-full border px-2 py-0.5 text-[10px]">
                      {report.status_code}
                    </span>
                  )}
                  {report.resolved && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700">
                      اتظبطت
                    </span>
                  )}
                </div>
                <p className="text-ink mt-2 text-sm leading-relaxed">
                  {humanise(report)}
                </p>
                <p className="text-muted mt-2 text-[11px]">
                  {report.method ?? "—"} {report.route ?? "—"} · {when(report.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => copy(report)}
                >
                  <Copy className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen((cur) => (cur === report.id ? null : report.id))}
                >
                  <AlertTriangle className="size-3.5" />
                  {open === report.id ? "إخفاء التفاصيل" : "التفاصيل"}
                </Button>
                <Button
                  type="button"
                  variant={report.resolved ? "ghost" : "outline"}
                  size="sm"
                  disabled={busy === report.id}
                  onClick={() => toggle(report)}
                >
                  {busy === report.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : report.resolved ? (
                    <RotateCcw className="size-3.5" />
                  ) : (
                    <Check className="size-3.5" />
                  )}
                  {report.resolved ? "إرجاع" : "تم الإصلاح"}
                </Button>
              </div>
            </div>

            {open === report.id && (
              <div className="border-line mt-3 space-y-2 border-t pt-3">
                <p className="text-muted text-[11px]">
                  المتصفح: {report.user_agent ?? "—"} · اللغة: {report.locale ?? "—"}
                  {report.digest ? ` · Digest: ${report.digest}` : ""}
                </p>
                <pre className="bg-ink/5 max-h-64 overflow-auto rounded-xl p-3 text-[11px] leading-relaxed whitespace-pre-wrap">
                  {report.message ?? "—"}
                  {report.stack ? `\n\n${report.stack}` : ""}
                </pre>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
