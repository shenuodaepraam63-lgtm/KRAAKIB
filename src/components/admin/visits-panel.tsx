"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  CalendarDays,
  Clock,
  Monitor,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearVisits, readVisits, summarize, type VisitStore } from "@/lib/visits";

const AR_DATE = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short",
});

function when(iso: string | null) {
  if (!iso) return "—";
  try {
    return AR_DATE.format(new Date(iso));
  } catch {
    return "—";
  }
}

const DEVICE_ICON = {
  mobile: Smartphone,
  tablet: Tablet,
  desktop: Monitor,
};

export function VisitsPanel() {
  // Rendering starts on the server, where localStorage does not exist, so the
  // store is loaded after mount to avoid a hydration mismatch.
  const [store, setStore] = useState<VisitStore | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStore(readVisits());
    setReady(true);
  }, []);

  const stats = summarize(store);
  const maxDay = Math.max(1, ...stats.perDay.map((d) => d.count));
  const recent = [...(store?.sessions ?? [])].reverse().slice(0, 10);

  function handleClear() {
    clearVisits();
    setStore(null);
  }

  return (
    <div className="space-y-6">
      {!ready ? (
        <p className="text-muted text-sm">جاري القراءة من المتصفح…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card
              label="إجمالي الزيارات"
              value={stats.totalVisits}
              Icon={Eye}
              tone="bg-turquoise/25"
            />
            <Card
              label="أيام زرت فيها"
              value={stats.daysVisited}
              Icon={CalendarDays}
              tone="bg-emerald-100"
            />
            <Card
              label="أول زيارة"
              value={when(stats.firstSeenAt)}
              Icon={Clock}
              tone="bg-lavender/25"
              small
            />
            <Card
              label="آخر زيارة"
              value={when(stats.lastSeenAt)}
              Icon={Clock}
              tone="bg-cream"
              small
            />
          </div>

          {stats.totalVisits === 0 && (
            <p className="border-line text-muted rounded-2xl border bg-white p-6 text-sm">
              مفيش زيارات مسجّلة على الجهاز ده لحد الآن. افتح المتجر من نفس المتصفح وهتتسجل
              تلقائياً.
            </p>
          )}

          {stats.perDay.length > 0 && (
            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-4 text-sm font-bold">آخر 14 يوم</h2>
              <div className="space-y-2">
                {stats.perDay.map(({ day, count }) => (
                  <div key={day} className="flex items-center gap-3">
                    <span className="text-muted w-24 shrink-0 text-[11px]" dir="ltr">
                      {day}
                    </span>
                    <div className="bg-cream h-2 flex-1 overflow-hidden rounded-full">
                      <div
                        className="h-full rounded-full bg-teal-700"
                        style={{ width: `${Math.max(6, (count / maxDay) * 100)}%` }}
                      />
                    </div>
                    <span className="text-ink w-6 text-end text-xs font-bold">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {stats.topPages.length > 0 && (
            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-3 text-sm font-bold">أكتر صفحات فتحتها</h2>
              <ul className="space-y-1.5">
                {stats.topPages.map(({ path, count }) => (
                  <li
                    key={path}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-muted truncate font-mono" dir="ltr">
                      {path}
                    </span>
                    <span className="text-ink shrink-0 font-bold">{count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recent.length > 0 && (
            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-3 text-sm font-bold">آخر الجلسات</h2>
              <ul className="divide-line divide-y">
                {recent.map((session) => {
                  const Icon = DEVICE_ICON[session.device];
                  return (
                    <li
                      key={session.startedAt}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                    >
                      <span className="flex items-center gap-2 text-xs">
                        <Icon className="size-3.5 text-teal-700" />
                        <span className="text-ink font-semibold">
                          {when(session.startedAt)}
                        </span>
                        <span className="text-muted">· {session.pages.length} صفحة</span>
                      </span>
                      <span className="text-muted text-[11px]" dir="ltr">
                        {session.locale}
                        {session.referrer ? ` · ${session.referrer}` : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={handleClear} className="gap-2">
              <Trash2 className="size-4" /> امسح سجل الزيارات من الجهاز
            </Button>
            <p className="text-muted text-[11px]">
              البيانات في المتصفح ده بس — مسحها مبيأثرش على الموقع ولا على السيرفر.
            </p>
          </div>

          <p className="text-muted font-mono text-[10px]" dir="ltr">
            visitor: {stats.visitorId ?? "—"}
          </p>
        </>
      )}
    </div>
  );
}

function Card({
  label,
  value,
  Icon,
  tone,
  small,
}: {
  label: string;
  value: string | number;
  Icon: typeof Eye;
  tone: string;
  small?: boolean;
}) {
  return (
    <div className="border-line rounded-2xl border bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-muted text-xs">{label}</p>
        <span
          className={`inline-flex size-8 items-center justify-center rounded-full ${tone}`}
        >
          <Icon className="text-ink size-4" />
        </span>
      </div>
      <p
        className={
          small
            ? "text-ink mt-2 text-sm leading-snug font-bold"
            : "text-ink mt-2 text-2xl font-bold"
        }
      >
        {value}
      </p>
    </div>
  );
}
