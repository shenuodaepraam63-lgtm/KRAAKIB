import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/storefront/empty-state";
import { getSubscribers } from "@/server/services/subscribers";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const { items, unavailable } = await getSubscribers();
  const active = items.filter((s) => s.is_active).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="المشتركين"
        description="الإيميلات اللي اتسجلت من خانة الاشتراك في آخر الصفحة."
      />

      {unavailable ? (
        <EmptyState
          title="مش قادرين نجيب القائمة دلوقتي"
          body="قاعدة البيانات مش متاحة — جرّبي تحديث الصفحة بعد شوية."
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="لسه مفيش مشتركين"
          body="أول ما حد يسجل إيميله من الموقع هيتظهر هنا على طول."
        />
      ) : (
        <div className="border-line overflow-hidden rounded-2xl border bg-white/60">
          <div className="border-line flex items-center justify-between border-b px-4 py-3">
            <p className="text-ink text-sm font-semibold">
              {active} مشترك نشط من {items.length}
            </p>
          </div>
          <table className="w-full text-start text-[13px]">
            <thead className="text-muted bg-paper/60 text-[11px] tracking-wide uppercase">
              <tr>
                <th className="px-4 py-2 text-start font-medium">الإيميل</th>
                <th className="px-4 py-2 text-start font-medium">تاريخ التسجيل</th>
                <th className="px-4 py-2 text-start font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id} className="border-line border-t">
                  <td className="text-ink px-4 py-2.5" dir="ltr">
                    {s.email}
                  </td>
                  <td className="text-muted px-4 py-2.5">
                    {new Date(s.created_at).toLocaleDateString("ar-EG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="text-muted px-4 py-2.5">
                    {s.is_active ? "نشط" : "ملغي"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
