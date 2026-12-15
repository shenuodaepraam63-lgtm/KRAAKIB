import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/storefront/empty-state";
import { OrdersBoard } from "@/components/admin/orders-board";
import { getOrders } from "@/server/services/orders";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const { items, unavailable } = await getOrders();

  return (
    <div className="space-y-8">
      <PageHeader
        title="الطلبات"
        description="كل طلب بوقته وتفاصيله: المحافظة والمركز والعنوان ورقايق الموبايل، وحالة الطلب — قيد الانتظار، تم، أو ملغي. اضغطي على الحالة عشان تحوّلي الطلب."
      />

      {unavailable ? (
        <EmptyState
          title="مش قادرين نجيب الطلبات دلوقتي"
          body="قاعدة البيانات مش متاحة — جرّبي تحديث الصفحة بعد شوية."
        />
      ) : (
        <OrdersBoard orders={items} />
      )}
    </div>
  );
}
