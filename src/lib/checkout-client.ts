import type { CartItem } from "@/lib/cart-item";
import type { Locale } from "@/types/db";
import { MESSAGES, messageFor } from "@/lib/messages";

export interface CheckoutResponse {
  /** Short order reference the customer keeps — the order is on the admin board. */
  reference: string;
  subtotal: number;
  shippingFee: number;
  adjusted: string[];
  /** Remaining checkout attempts in the shared short window. */
  rateLimitRemaining?: number;
}

/** Error that already carries a sentence fit to show the visitor. */
export class CheckoutError extends Error {
  constructor(
    message: string,
    public code: string,
    public invalid?: string[]
  ) {
    super(message);
    this.name = "CheckoutError";
  }
}

export interface DeliveryPayload {
  phone: string;
  phone2?: string;
  governorate: string;
  center: string;
  addressDetails: string;
}

export async function requestCheckout(
  items: CartItem[],
  locale: Locale,
  delivery: DeliveryPayload,
  note?: string
): Promise<CheckoutResponse> {
  let res: Response;
  try {
    res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-locale": locale },
      body: JSON.stringify({
        locale,
        note: note?.trim() || undefined,
        phone: delivery.phone.trim(),
        phone2: delivery.phone2?.trim() || undefined,
        governorate: delivery.governorate,
        center: delivery.center,
        addressDetails: delivery.addressDetails.trim(),
        items: items.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          name: i.nameAr,
          nameEn: i.nameEn,
          price: i.price,
          color: i.color,
          size: i.size,
          quantity: i.quantity,
        })),
      }),
    });
  } catch {
    throw new CheckoutError(MESSAGES.NETWORK[locale], "NETWORK");
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
      details?: { invalid?: string[] };
    };
    const code = data.error ?? "SERVER_ERROR";
    // Prefer the server's own sentence; fall back to the catalogue for old
    // responses. The raw code never reaches the visitor.
    const remaining = Number(res.headers.get("X-RateLimit-Remaining"));
    const warning = Number.isFinite(remaining) && remaining <= 2
      ? locale === "ar"
        ? ` تنبيه: متبقي ${remaining} ${remaining === 1 ? "محاولة" : "محاولتين"} خلال دقيقتين.`
        : ` Heads up: ${remaining} checkout attempt${remaining === 1 ? "" : "s"} left in the next 2 minutes.`
      : "";
    throw new CheckoutError(
      `${data.message ?? messageFor(code, locale)}${warning}`,
      code,
      data.details?.invalid
    );
  }
  const data = (await res.json()) as CheckoutResponse;
  const remaining = res.headers.get("X-RateLimit-Remaining");
  if (remaining !== null) data.rateLimitRemaining = Number(remaining);
  return data;
}
