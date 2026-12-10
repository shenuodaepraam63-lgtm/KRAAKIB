import {
  Package,
  CheckCircle2,
  PackageX,
  FolderTree,
  MessageCircle,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { getAdminSession } from "@/server/auth";
import { getAdminStats } from "@/server/services/admin-stats";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [session, stats] = await Promise.all([getAdminSession(), getAdminStats()]);

  const cards = [
    {
      label: "إجمالي المنتجات",
      value: stats.totalProducts,
      Icon: Package,
      tone: "bg-turquoise/25",
    },
    {
      label: "منتجات نشطة",
      value: stats.activeProducts,
      Icon: CheckCircle2,
      tone: "bg-emerald-100",
    },
    {
      label: "غير متوفر",
      value: stats.outOfStock,
      Icon: PackageX,
      tone: "bg-pink/30",
    },
    {
      label: "الأقسام",
      value: stats.categories,
      Icon: FolderTree,
      tone: "bg-lavender/25",
    },
    {
      label: "نقرات واتساب (30 يوم)",
      value: stats.clicks30d,
      Icon: MessageCircle,
      tone: "bg-cream",
    },
  ];

  const max = Math.max(1, ...stats.clicksWeek.map((d) => d.count));

  return (
    <div>
      <PageHeader
        title={`أهلاً ${session?.role === "owner" ? "رحيل" : "بك"} 👋`}
        description="نظرة سريعة على المتجر ونشاط الطلبات."
      />

      {!stats.live && (
        <div className="mb-5 flex items-start gap-2 rounded-none border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            مش قادرين نوصل لقاعدة البيانات من البيئة الحالية (الشبكة مقفولة في بيئة
            المعاينة). الأرقام دي هتفضل أصفار لحد ما تشغلي الموقع على Vercel أو جهاز بيه
            اتصال بـ Supabase.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, Icon, tone }) => (
          <div key={label} className="border-line rounded-none border bg-white p-4">
            <span
              className={`mb-3 flex size-9 items-center justify-center rounded-none ${tone} text-ink`}
            >
              <Icon className="size-4" />
            </span>
            <p className="text-ink text-2xl font-bold">{value}</p>
            <p className="text-muted mt-0.5 text-[11px] font-semibold">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="border-line rounded-none border bg-white p-5">
          <h2 className="text-ink text-lg">نقرات واتساب — آخر ٧ أيام</h2>
          {stats.clicksWeek.length === 0 ? (
            <p className="text-muted mt-6 text-sm">لا توجد بيانات بعد.</p>
          ) : (
            <div className="mt-6 flex h-40 items-end gap-2">
              {stats.clicksWeek.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-ink text-[10px] font-bold">{d.count}</span>
                  <div
                    className="bg-turquoise/70 w-full rounded-t-lg"
                    style={{ height: `${Math.max(4, (d.count / max) * 100)}%` }}
                  />
                  <span className="text-muted text-[9px]">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-line text-cream rounded-none border bg-teal-900 p-5">
          <h2 className="text-cream text-lg">اختصارات سريعة</h2>
          <div className="mt-4 space-y-2">
            {[
              { href: "/admin/products", label: "إضافة منتج جديد" },
              { href: "/admin/collections", label: "إدارة الكولكشنات" },
              { href: "/admin/content", label: "تعديل بانر الرئيسية" },
              { href: "/admin/settings", label: "رقم واتساب والشحن" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="bg-cream/10 hover:bg-cream/20 flex items-center justify-between rounded-none px-3 py-2.5 text-sm transition"
              >
                {l.label}
                <ArrowUpRight className="text-turquoise size-4 rtl:-scale-x-100" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
