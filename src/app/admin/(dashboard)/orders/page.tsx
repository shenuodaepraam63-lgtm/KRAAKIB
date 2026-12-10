import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/storefront/empty-state";
import { getOrders } from "@/server/services/orders";

export const dynamic = "force-dynamic";

function money(n: number) {
  return `${n.toLocaleString("ar-EG")} ج.م`;
}

export default async function AdminOrdersPage() {
  const { items, unavailable } = await getOrders();

  return (
    <div className="space-y-8">
      <PageHeader
        title="الطلبات"
        description="كل طلب اتكوّن على الموقع، بالسعر اللي العميل شافه ووافق عليه. التسليم والدفع بيتفقوا عليه في الواتساب."
      />

      {unavailable ? (
        <EmptyState
          title="مش قادرين نجيب الطلبات دلوقتي"
          body="قاعدة البيانات مش متاحة — جرّبي تحديث الصفحة بعد شوية."
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="لسه مفيش طلبات"
          body="أول ما حد يكمّل طلب من الموقع هيظهر هنا على طول، والسعر اللي اتحفظ هو اللي قدامه."
        />
      ) : (
        <div className="border-line overflow-x-auto rounded-2xl border bg-white/60">
          <table className="w-full min-w-[640px] text-start text-[13px]">
            <thead className="text-muted bg-paper/60 text-[11px] tracking-wide uppercase">
              <tr>
                <th className="px-4 py-2.5 text-start font-medium">رقم الطلب</th>
                <th className="px-4 py-2.5 text-start font-medium">التاريخ</th>
                <th className="px-4 py-2.5 text-start font-medium">القطع</th>
                <th className="px-4 py-2.5 text-start font-medium">الشحن</th>
                <th className="px-4 py-2.5 text-start font-medium">الإجمالي</th>
                <th className="px-4 py-2.5 text-start font-medium">ملاحظة العميل</th>
              </tr>
            </thead>
            <tbody>
              {items.map((order) => (
                <tr key={order.id} className="border-line border-t align-top">
                  <td
                    className="text-ink px-4 py-3 font-mono text-[12px] font-semibold"
                    dir="ltr"
                  >
                    {order.reference}
                  </td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {new Date(order.created_at).toLocaleString("ar-EG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="text-muted px-4 py-3">{order.item_count}</td>
                  <td className="text-muted px-4 py-3 whitespace-nowrap">
                    {order.shipping_fee === 0 ? "مجانًا" : money(order.shipping_fee)}
                  </td>
                  <td className="text-ink px-4 py-3 font-semibold whitespace-nowrap">
                    {money(order.total)}
                  </td>
                  <td className="text-muted max-w-[18rem] px-4 py-3 text-[12px] leading-relaxed">
                    {order.note || "—"}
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
