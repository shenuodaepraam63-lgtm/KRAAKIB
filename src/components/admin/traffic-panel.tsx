import {
  Users,
  Eye,
  Radio,
  UserPlus,
  Repeat,
  Smartphone,
  Monitor,
  Tablet,
  Bot,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Aggregate } from "@/server/services/analytics";

const NUMBER = new Intl.NumberFormat("ar-EG");

const WEEKDAY = new Intl.DateTimeFormat("ar-EG", { weekday: "short" });
const DAY_MONTH = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" });

function dayLabel(day: string) {
  const date = new Date(`${day}T12:00:00`);
  return {
    top: DAY_MONTH.format(date),
    short: WEEKDAY.format(date),
  };
}

/**
 * The honest view of traffic: people, not hits. Everything here excludes bots,
 * collapses reloads, and says "unavailable" rather than guessing a zero.
 */
export function TrafficPanel({
  aggregate,
  unavailable,
  days,
}: {
  aggregate: Aggregate;
  unavailable: boolean;
  days: number;
}) {
  if (unavailable) {
    return (
      <p className="border-line text-muted bg-cream/60 rounded-2xl border p-6 text-sm leading-relaxed">
        مش قادرين نقرا أرقام الزيارات دلوقتي — ده غالباً انقطاع مؤقت في قاعدة البيانات.
        جرّبي تحديث الصفحة بعد شوية، ومش هنعرض رقم مش حقيقي في الوقت ده.
      </p>
    );
  }

  const hasData = aggregate.visitors > 0;
  const maxDay = Math.max(1, ...aggregate.days.map((d) => d.visitors));
  const deviceTotal =
    aggregate.devices.mobile + aggregate.devices.tablet + aggregate.devices.desktop;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="زوّار مختلفين"
          value={aggregate.visitors}
          hint={`آخر ${days} يوم`}
          Icon={Users}
          accent
        />
        <Stat
          label="دلوقتي على الموقع"
          value={aggregate.online}
          hint="آخر 5 دقايق"
          Icon={Radio}
        />
        <Stat
          label="صفحات اتفتحت"
          value={aggregate.pageviews}
          hint={`من ${aggregate.visitors} زاير`}
          Icon={Eye}
        />
        <Stat
          label="جديد النهاردة"
          value={aggregate.newToday}
          hint={
            aggregate.returningToday > 0
              ? `+ ${aggregate.returningToday} راجع تاني`
              : "أول مرة يدخلوا"
          }
          Icon={UserPlus}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat
          label="آخر 7 أيام"
          value={aggregate.last7}
          sub="زاير مختلف"
          Icon={TrendingUp}
        />
        <MiniStat
          label="آخر 30 يوم"
          value={aggregate.last30}
          sub="زاير مختلف"
          Icon={Repeat}
        />
        <MiniStat
          label="اتفلتروا كـ بوت"
          value={aggregate.bots}
          sub="مش محسوبين فوق"
          Icon={Bot}
        />
      </div>

      <p className="text-muted border-line rounded-xl border border-dashed bg-white/60 p-3 text-[11px] leading-relaxed">
        العدّاد من غير كوكيز ومن غير ما نخزّن IP: الزاير معرّف برقم عشوائي في متصفحه هو،
        واليوم بيتسجل مرة واحدة بس مهما عمل ريفريش. البوتات بتتفلتر قبل ما تتسجل، وأي رقم
        مش قادرين نقراه بنقول عليه «مش متاح» بدل ما نخترع صفر.
      </p>

      {!hasData ? (
        <div className="border-line bg-cream/60 rounded-2xl border p-6 text-center">
          <p className="text-ink text-sm font-medium">لسه في أول الطريق.</p>
          <p className="text-muted mx-auto mt-1 max-w-md text-xs leading-relaxed">
            العدّاد بدأ يشتغل دلوقتي. كل زاير حقيقي بيدخل الموقع بيتسجل مرة واحدة في اليوم
            — مش كل ريفريش. افتحي الموقع من موبايلك أو ابعتيه لحد وهتشوف الرقم بيتحرك هنا.
          </p>
        </div>
      ) : (
        <>
          <section className="border-line rounded-2xl border bg-white p-5">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-ink text-sm font-bold">الزيارات يوم بيوم</h2>
              <span className="text-muted text-[11px]">
                آخر {aggregate.days.length} يوم
              </span>
            </div>
            <div className="flex h-40 items-end gap-1.5" dir="ltr">
              {[...aggregate.days].reverse().map((d) => {
                const height = Math.max(4, Math.round((d.visitors / maxDay) * 100));
                const label = dayLabel(d.day);
                return (
                  <div
                    key={d.day}
                    className="group flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-ink text-[10px] font-bold opacity-0 transition group-hover:opacity-100">
                      {NUMBER.format(d.visitors)}
                    </span>
                    <div
                      className="bg-turquoise w-full rounded-t-md transition group-hover:bg-teal-700"
                      style={{ height: `${height}%` }}
                      title={`${label.top} — ${d.visitors} زاير · ${d.pageviews} صفحة`}
                    />
                    <span className="text-muted text-[9px] whitespace-nowrap">
                      {label.short}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid gap-3 lg:grid-cols-2">
            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-3 text-sm font-bold">بيتصفحوا بإيه</h2>
              <div className="space-y-2.5">
                <DeviceBar
                  Icon={Smartphone}
                  label="موبايل"
                  value={aggregate.devices.mobile}
                  total={deviceTotal}
                />
                <DeviceBar
                  Icon={Monitor}
                  label="كمبيوتر"
                  value={aggregate.devices.desktop}
                  total={deviceTotal}
                />
                <DeviceBar
                  Icon={Tablet}
                  label="تابلت"
                  value={aggregate.devices.tablet}
                  total={deviceTotal}
                />
              </div>
            </section>

            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-3 text-sm font-bold">جايين منين</h2>
              {aggregate.sources.length === 0 ? (
                <p className="text-muted text-xs">مفيش بيانات كفاية بعد.</p>
              ) : (
                <ul className="space-y-1.5">
                  {aggregate.sources.map(({ source, visitors }) => (
                    <li
                      key={source}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-muted truncate" dir="ltr">
                        {source === "direct" ? "مباشر / لينك متشير" : source}
                      </span>
                      <span className="text-ink shrink-0 font-bold">
                        {NUMBER.format(visitors)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {aggregate.topPages.length > 0 && (
            <section className="border-line rounded-2xl border bg-white p-5">
              <h2 className="text-ink mb-3 text-sm font-bold">أكتر صفحات بتتفتح</h2>
              <ul className="space-y-1.5">
                {aggregate.topPages.map(({ path, views }) => (
                  <li
                    key={path}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-muted truncate font-mono" dir="ltr">
                      {path}
                    </span>
                    <span className="text-ink shrink-0 font-bold">
                      {NUMBER.format(views)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  Icon,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  Icon: typeof Users;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        accent ? "bg-turquoise/20 border-teal-900/15" : "border-line bg-white"
      )}
    >
      <Icon className="text-teddy size-4" />
      <p className="text-muted mt-3 text-[11px]">{label}</p>
      <p className="text-ink mt-0.5 text-2xl font-bold tabular-nums">
        {NUMBER.format(value)}
      </p>
      <p className="text-muted mt-0.5 text-[10px]">{hint}</p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  sub,
  Icon,
}: {
  label: string;
  value: number;
  sub: string;
  Icon: typeof Users;
}) {
  return (
    <div className="border-line flex items-center gap-3 rounded-2xl border bg-white p-4">
      <span className="bg-cream text-teddy flex size-9 shrink-0 items-center justify-center rounded-xl">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-muted text-[11px]">{label}</p>
        <p className="text-ink text-lg font-bold tabular-nums">{NUMBER.format(value)}</p>
      </div>
      <span className="text-muted ms-auto shrink-0 text-[10px]">{sub}</span>
    </div>
  );
}

function DeviceBar({
  Icon,
  label,
  value,
  total,
}: {
  Icon: typeof Users;
  label: string;
  value: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <Icon className="text-teddy size-3.5 shrink-0" />
      <span className="text-muted w-16 shrink-0 text-[11px]">{label}</span>
      <div className="bg-cream h-2 flex-1 overflow-hidden rounded-full">
        <div
          className="bg-turquoise h-full rounded-full"
          style={{ width: `${Math.max(3, pct)}%` }}
        />
      </div>
      <span className="text-ink w-14 shrink-0 text-end text-[11px] font-bold tabular-nums">
        {NUMBER.format(value)}
        <span className="text-muted font-normal"> · {pct}%</span>
      </span>
    </div>
  );
}
