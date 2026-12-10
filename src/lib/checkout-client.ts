import type { CartItem } from "@/lib/cart-item";
import type { Locale } from "@/types/db";

export interface CheckoutResponse {
  url: string;
  message: string;
  subtotal: number;
  shippingFee: number;
  adjusted: string[];
}

export async function requestCheckout(
  items: CartItem[],
  locale: Locale,
  note?: string
): Promise<CheckoutResponse> {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      locale,
      note: note?.trim() || undefined,
      items: items.map((i) => ({
        productId: i.productId,
        slug: i.slug,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
      })),
    }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? "CHECKOUT_FAILED");
  }
  return (await res.json()) as CheckoutResponse;
}
