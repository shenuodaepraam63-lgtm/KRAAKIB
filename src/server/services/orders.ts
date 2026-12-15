import "server-only";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";

export type OrderStatus = "pending" | "completed" | "cancelled";

export interface OrderItemRow {
  name_ar: string;
  name_en: string | null;
  price: number;
  quantity: number;
  color: string | null;
  size: string | null;
  image_url: string | null;
  line_total: number | null;
}

export interface OrderRow {
  id: string;
  reference: string;
  locale: string | null;
  subtotal: number;
  shipping_fee: number;
  total: number;
  item_count: number;
  note: string | null;
  status: OrderStatus;
  created_at: string;
  phone: string | null;
  phone2: string | null;
  governorate: string | null;
  center: string | null;
  address_details: string | null;
  items: OrderItemRow[];
}

/** Older rows may carry pre-status values; everything not completed or
 * cancelled reads as waiting — which is what the owner needs to act on. */
function normalizeStatus(status: string): OrderStatus {
  return status === "completed" || status === "cancelled" ? status : "pending";
}

/**
 * The order trail behind every WhatsApp message: what was ordered, at what
 * price, when, and — since the delivery form — where it is going and on which
 * numbers. Amounts stay read-only: a total edited afterwards is a promise
 * broken after the fact. Status is the one field the owner moves.
 */
export async function getOrders(limit = 200): Promise<{
  items: OrderRow[];
  unavailable: boolean;
}> {
  if (!canUseLiveData()) return { items: [], unavailable: true };
  try {
    const supabase = createAdminClient();
    const { data, error } = await withTimeout(
      supabase
        .from("orders")
        .select(
          `id, reference, locale, subtotal, shipping_fee, total, item_count, note,
           status, created_at, phone, phone2, governorate, center, address_details,
           order_items(name_ar, name_en, price, quantity, color, size, image_url, line_total)`
        )
        .order("created_at", { ascending: false })
        .limit(limit),
      4000
    );
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as unknown as (Omit<OrderRow, "status"> & {
      status: string;
      order_items: OrderItemRow[];
    })[];
    return {
      items: rows.map((row) => {
        const { order_items, status, ...rest } = row;
        return { ...rest, status: normalizeStatus(status), items: order_items ?? [] };
      }),
      unavailable: false,
    };
  } catch {
    return { items: [], unavailable: true };
  }
}

/** Moves one order between قيد الانتظار / تم / ملغي. */
export async function setOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
}
