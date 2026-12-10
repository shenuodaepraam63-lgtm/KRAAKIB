import type { CartItem } from "@/lib/cart-item";
import type { Locale } from "@/types/db";
import { MESSAGES, messageFor } from "@/lib/messages";

export interface CheckoutResponse {
  url: string;
  message: string;
  subtotal: number;
  shippingFee: number;
  adjusted: string[];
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

export async function requestCheckout(
  items: CartItem[],
  locale: Locale,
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
        items: items.map((i) => ({
          productId: i.productId,
          slug: i.slug,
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
    throw new CheckoutError(
      data.message ?? messageFor(code, locale),
      code,
      data.details?.invalid
    );
  }
  return (await res.json()) as CheckoutResponse;
}
