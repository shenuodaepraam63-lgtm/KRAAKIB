import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";

export type OrderRow = {
  id: string;
  reference: string;
  locale: string | null;
  subtotal: number;
  shipping_fee: number;
  total: number;
  item_count: number;
  note: string | null;
  status: string;
  created_at: string;
};

/**
 * The order trail behind every WhatsApp message.
 *
 * Fulfilment happens in the chat — the customer's own number and name arrive
 * there. What this gives the owner is proof: what was ordered, at what price,
 * and when. Read-only on purpose: a total edited afterwards is a promise broken
 * after the fact, and the price the customer agreed to must stay the price on
 * record.
 */
export async function getOrders(limit = 100): Promise<{
  items: OrderRow[];
  unavailable: boolean;
}> {
  if (!canUseLiveData()) return { items: [], unavailable: true };
  try {
    const supabase = createBackendClient();
    const { data, error } = await withTimeout(
      supabase
        .from("orders")
        .select(
          "id, reference, locale, subtotal, shipping_fee, total, item_count, note, status, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(limit),
      4000
    );
    if (error) throw new Error(error.message);
    return { items: (data ?? []) as OrderRow[], unavailable: false };
  } catch {
    return { items: [], unavailable: true };
  }
}
