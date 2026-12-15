"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Phone,
  ReceiptText,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { readApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import type { OrderRow, OrderStatus } from "@/server/services/orders";

type TabId = "all" | OrderStatus;

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "pending", label: "قيد الانتظار" },
  { id: "completed", label: "تم" },
  { id: "cancelled", label: "ملغي" },
];

const STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; Icon: typeof Clock3 }
> = {
  pending: {
    label: "قيد الانتظار",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Clock3,
  },
  completed: {
    label: "تم",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  cancelled: {
    label: "ملغي",
    className: "bg-red-50 text-red-700 border-red-200",
    Icon: XCircle,
  },
};

function money(n: number) {
  return `${n.toLocaleString("ar-EG")} ج.م`;
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * The owner's order board: every order with its time, delivery data, phones
 * and line items, sorted into the three baskets she works from — قيد
 * الانتظار / تم / ملغي — with one tap to move an order between them.
 */
export function OrdersBoard({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      completed: orders.filter((o) => o.status === "completed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    }),
    [orders]
  );

  const visible = useMemo(
    () => (tab === "all" ? orders : orders.filter((o) => o.status === tab)),
    [orders, tab]
  );

  async function move(order: OrderRow, status: OrderStatus) {
    setBusyId(order.id);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      toast.success(
        status === "completed"
          ? `الطلب ${order.reference} اتحوّل لـ «تم»`
          : status === "cancelled"
            ? `الطلب ${order.reference} اتحوّل لـ «ملغي»`
            : `الطلب ${order.reference} رجع لـ «قيد الانتظار»`
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حصلت مشكلة — جرّبي تاني.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Baskets: الكل + the three states, each with its live count. */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={
                active
                  ? "border-ink bg-ink text-paper flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold"
                  : "border-line text-muted hover:text-ink flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[13px] font-semibold transition"
              }
            >
              {t.label}
              <span
                className={
                  active
                    ? "bg-paper/20 rounded-full px-1.5 py-0.5 text-[11px] font-bold"
                    : "bg-paper rounded-full px-1.5 py-0.5 text-[11px] font-bold"
                }
              >
                {counts[t.id]}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="border-line text-muted rounded-2xl border border-dashed p-10 text-center text-sm">
          <ReceiptText className="mx-auto mb-3 size-6 opacity-50" />
          {tab === "all"
            ? "لسه مفيش طلبات — أول طلب من الموقع هيظهر هنا على طول."
            : tab === "pending"
              ? "مفيش طلبات قيد الانتظار — كلها خلصت أو اتلغت."
              : tab === "completed"
                ? "لسه مفيش طلبات مكتملة."
                : "لسه مفيش طلبات ملغية."}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const meta = STATUS_META[order.status];
            const busy = busyId === order.id;
            return (
              <article
                key={order.id}
                className="border-line space-y-4 rounded-2xl border bg-white p-4 sm:p-5"
              >
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-ink font-mono text-[13px] font-bold" dir="ltr">
                      {order.reference}
                    </span>
                    <span className="text-muted text-[12px]">
                      {formatWhen(order.created_at)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.className}`}
                    >
                      <meta.Icon className="size-3" />
                      {meta.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["pending", "قيد الانتظار"],
                        ["completed", "تم"],
                        ["cancelled", "ملغي"],
                      ] as [OrderStatus, string][]
                    )
                      .filter(([status]) => status !== order.status)
                      .map(([status, label]) => (
                        <Button
                          key={status}
                          size="sm"
                          variant={status === "completed" ? "solid" : "outline"}
                          disabled={busy}
                          onClick={() => move(order, status)}
                        >
                          {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
                          {label}
                        </Button>
                      ))}
                  </div>
                </header>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Delivery data the customer filled in on the cart. */}
                  <div className="bg-paper/60 space-y-2 rounded-xl p-3 text-[13px]">
                    <p className="text-ink font-semibold">
                      {order.governorate ?? "—"}
                      {order.center ? ` · ${order.center}` : ""}
                    </p>
                    {order.address_details && (
                      <p className="text-muted flex items-start gap-1.5 leading-relaxed">
                        <MapPin className="mt-0.5 size-3.5 shrink-0" />
                        {order.address_details}
                      </p>
                    )}
                    <div className="flex flex-col gap-1">
                      {order.phone && (
                        <a
                          href={`tel:${order.phone}`}
                          className="text-ink flex items-center gap-1.5 font-medium"
                          dir="ltr"
                        >
                          <Phone className="size-3.5" />
                          {order.phone}
                        </a>
                      )}
                      {order.phone2 && (
                        <a
                          href={`tel:${order.phone2}`}
                          className="text-muted flex items-center gap-1.5"
                          dir="ltr"
                        >
                          <Phone className="size-3.5" />
                          {order.phone2}
                        </a>
                      )}
                      {!order.phone && !order.phone2 && (
                        <span className="text-muted">مفيش رقم موبايل</span>
                      )}
                    </div>
                    {order.note && (
                      <p className="text-muted border-line border-t pt-2 text-[12px] italic">
                        “{order.note}”
                      </p>
                    )}
                  </div>

                  {/* What was ordered, line by line. */}
                  <div className="space-y-1.5 text-[13px]">
                    {order.items.length === 0 ? (
                      <p className="text-muted">
                        {order.item_count} قطعة (التفاصيل مش متاحة)
                      </p>
                    ) : (
                      order.items.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-ink truncate">
                            {item.name_ar} × {item.quantity}
                            {item.color ? ` · ${item.color}` : ""}
                            {item.size ? ` · ${item.size}` : ""}
                          </span>
                          <span className="text-muted shrink-0 text-[12px]">
                            {money(item.price * item.quantity)}
                          </span>
                        </div>
                      ))
                    )}
                    <div className="border-line text-muted mt-2 flex justify-between border-t pt-2 text-[12px]">
                      <span>الشحن</span>
                      <span>
                        {order.shipping_fee === 0 ? "مجانًا" : money(order.shipping_fee)}
                      </span>
                    </div>
                    <div className="text-ink flex justify-between text-sm font-bold">
                      <span>الإجمالي</span>
                      <span>{money(order.total)}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
