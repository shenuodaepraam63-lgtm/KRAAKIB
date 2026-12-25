import {
  Activity,
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  Eye,
  FolderTree,
  MessageCircle,
  Package,
  PackageX,
  Plus,
  ReceiptText,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { getAdminSession } from "@/server/auth";
import { getAdminStats } from "@/server/services/admin-stats";
import { WHATSAPP_SOURCE_LABELS as SOURCE_LABELS } from "@/lib/whatsapp-sources";

export const dynamic = "force-dynamic";

const NUMBER = new Intl.NumberFormat("ar-EG");

export default async function AdminOverviewPage() {
  const [session, stats] = await Promise.all([getAdminSession(), getAdminStats()]);
  const cards = [
    {
      label: "إجمالي المنتجات",
      value: stats.totalProducts,
      Icon: Package,
      tone: "bg-sky-50 text-sky-700",
      hint: "في الكتالوج",
    },
    {
      label: "منتجات نشطة",
      value: stats.activeProducts,
      Icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-700",
      hint: "متاحة للعرض",
    },
    {
      label: "غير متوفر",
      value: stats.outOfStock,
      Icon: PackageX,
      tone: "bg-rose-50 text-rose-700",
      hint: "تحتاج مراجعة",
    },
    {
      label: "الأقسام",
      value: stats.categories,
      Icon: FolderTree,
      tone: "bg-violet-50 text-violet-700",
      hint: "تنظم منتجاتك",
    },
    {
      label: "نقرات واتساب اليوم",
      value: stats.clicksToday,
      Icon: MessageCircle,
      tone: "bg-pink-soft text-teal-800",
      hint: "تواصل العملاء",
    },
  ];
  const max = Math.max(1, ...stats.clicksWeek.map((day) => day.count));
  const totalWeek = stats.clicksWeek.reduce((sum, day) => sum + day.count, 0);
  const activeRate = stats.totalProducts
    ? Math.round((stats.activeProducts / stats.totalProducts) * 100)
    : 0;

  return (
    <div>
      <PageHeader
        title={`أهلاً ${session?.role === "owner" ? "رحيل" : "بك"} 👋`}
        description="ملخص سريع لحالة المتجر ونشاط العملاء."
        action={
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-800 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-teal-900"
          >
            <Plus className="size-4" /> إضافة منتج
          </Link>
        }
      />

      {!stats.live && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-5 text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            تعذّر تحميل بيانات المتجر الآن. الأرقام مخفية حتى لا تعرض بيانات غير دقيقة؛
            تحققي من اتصال قاعدة البيانات ثم أعيدي المحاولة.
          </p>
        </div>
      )}

      <section
        aria-label="ملخص المتجر"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        {cards.map(({ label, value, Icon, tone, hint }) => (
          <article
            key={label}
            className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,43,39,0.025)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex size-10 items-center justify-center rounded-xl ${tone}`}
              >
                <Icon className="size-[18px]" />
              </span>
              <span className="rounded-full bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-400">
                {hint}
              </span>
            </div>
            <p className="mt-4 text-[27px] leading-none font-extrabold tracking-tight text-slate-900">
              {stats.live ? NUMBER.format(value) : "—"}
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-500">{label}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,43,39,0.025)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-pink-soft flex size-8 items-center justify-center rounded-lg text-teal-800">
                  <Activity className="size-4" />
                </span>
                <h2 className="text-sm font-bold text-slate-900">تفاعل العملاء</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">نقرات واتساب خلال آخر ٧ أيام</p>
            </div>
            <span className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-600">
              {stats.live ? `${NUMBER.format(stats.clicks30d)} خلال ٣٠ يوم` : "غير متاح"}
            </span>
          </div>

          {!stats.live ? (
            <div className="mt-6 flex min-h-36 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-xs text-slate-500">
              سيظهر الرسم بعد استعادة الاتصال بقاعدة البيانات.
            </div>
          ) : totalWeek === 0 ? (
            <div className="mt-6 flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
                <MessageCircle className="size-4" />
              </span>
              <p className="mt-3 text-xs font-bold text-slate-700">
                لا توجد نقرات مسجلة هذا الأسبوع
              </p>
              <p className="mt-1 max-w-sm text-[11px] leading-5 text-slate-500">
                سيظهر نشاط العملاء هنا بمجرد تفاعلهم مع روابط واتساب في المتجر.
              </p>
            </div>
          ) : (
            <div className="mt-7 flex h-44 items-end gap-2 sm:gap-4">
              {stats.clicksWeek.map((day) => {
                const height = Math.max(7, (day.count / max) * 100);
                return (
                  <div
                    key={day.day}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-[10px] font-bold text-slate-500">
                      {NUMBER.format(day.count)}
                    </span>
                    <div className="flex h-[72%] w-full items-end rounded-lg bg-slate-50 p-1">
                      <div
                        className="w-full rounded-md bg-gradient-to-t from-teal-700 to-emerald-400 transition-all"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-medium text-slate-400">
                      {day.day.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {stats.live && totalWeek > 0 && stats.bySource.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-600">مصادر التواصل</p>
                <Link
                  href="/admin/visits"
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 hover:text-teal-900"
                >
                  تفاصيل الزيارات <ArrowUpLeft className="size-3" />
                </Link>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {stats.bySource.slice(0, 4).map(({ source, count }) => (
                  <li
                    key={source}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px]"
                  >
                    <span className="truncate text-slate-500">
                      {SOURCE_LABELS[source] ?? source}
                    </span>
                    <span className="font-bold text-slate-800">
                      {NUMBER.format(count)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>

        <div className="space-y-5">
          <article className="overflow-hidden rounded-2xl bg-[var(--color-teal-900)] p-5 text-white shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.12em] text-emerald-200/70">
                  حالة الكتالوج
                </p>
                <h2 className="mt-2 text-lg font-bold">منتجاتك النشطة</h2>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-emerald-100">
                <ShoppingBag className="size-[18px]" />
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <p className="text-3xl font-extrabold">
                {stats.live ? `${activeRate}%` : "—"}
              </p>
              <p className="pb-1 text-[11px] text-white/55">
                {stats.live
                  ? `${NUMBER.format(stats.activeProducts)} من ${NUMBER.format(stats.totalProducts)} منتج`
                  : "البيانات غير متاحة"}
              </p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-300 transition-all"
                style={{ width: `${stats.live ? activeRate : 0}%` }}
              />
            </div>
            <Link
              href="/admin/products"
              className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-100 hover:text-white"
            >
              إدارة المنتجات <ArrowUpLeft className="size-3.5" />
            </Link>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,43,39,0.025)] sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">إجراءات سريعة</h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  اختصارات للأعمال اليومية
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                <ArrowUpLeft className="size-4" />
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { href: "/admin/products", label: "منتج جديد", Icon: Plus },
                { href: "/admin/orders", label: "الطلبات", Icon: ReceiptText },
                { href: "/admin/collections", label: "المجموعات", Icon: FolderTree },
                { href: "/admin/visits", label: "الزيارات", Icon: Eye },
              ].map(({ href, label, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group hover:border-line-strong hover:bg-pink-soft flex min-h-14 items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 text-[11px] font-bold text-slate-600 transition hover:text-teal-800"
                >
                  <Icon className="size-4 text-slate-400 transition group-hover:text-teal-700" />
                  {label}
                </Link>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
