import "server-only";
import { callBackend } from "@/server/integrations/backend";
import type { CheckoutInput } from "@/server/validators/checkout";
import { isFixable } from "@/lib/messages";

export interface ChangedLine {
  slug: string;
  nameAr: string;
  nameEn: string;
  reason: "price_changed" | "unavailable" | "removed" | "stock";
  oldPrice?: number;
  newPrice?: number;
  requested?: number;
  available?: number;
}

export type CheckoutResult =
  | {
      ok: true;
      reference: string;
      orderId: string;
      url: string;
      message: string;
      subtotal: number;
      shippingFee: number;
      adjusted: string[];
    }
  | {
      ok: false;
      code:
        | "EMPTY"
        | "UNAVAILABLE"
        | "NOT_FOUND"
        | "PRICE_CHANGED"
        | "STOCK"
        | "RATE_LIMITED";
      changed: ChangedLine[];
      recomputed?: boolean;
    };

/** Order pricing, stock checks and persistence live in the isolated API service. */
export async function prepareCheckout(
  input: CheckoutInput,
  request?: Request
): Promise<CheckoutResult> {
  try {
    const headers: Record<string, string> = {};
    const forwarded = request?.headers.get("x-forwarded-for");
    const userAgent = request?.headers.get("user-agent");
    if (forwarded) headers["x-forwarded-for"] = forwarded;
    if (userAgent) headers["user-agent"] = userAgent;

    const response = await callBackend("checkout", {
      method: "POST",
      headers,
      body: JSON.stringify(input),
    });
    const payload = await response.json().catch(() => null);
    if (response.ok && payload?.reference && payload?.orderId) {
      return {
        ok: true,
        reference: payload.reference,
        orderId: payload.orderId,
        url: payload.url,
        message: payload.message,
        subtotal: payload.subtotal,
        shippingFee: payload.shippingFee,
        adjusted: payload.adjusted ?? [],
      };
    }

    const code = payload?.error;
    if (response.status === 429 || code === "RATE_LIMITED") {
      return { ok: false, code: "RATE_LIMITED", changed: [] };
    }
    if (code === "PRICE_CHANGED" || code === "STOCK") {
      return { ok: false, code, changed: payload.changed ?? [] };
    }
    if (code === "INVALID_INPUT" && input.items.length === 0) {
      return { ok: false, code: "EMPTY", changed: [] };
    }
    if (code === "CART_UNAVAILABLE") {
      return { ok: false, code: "UNAVAILABLE", changed: payload.changed ?? [] };
    }
    return { ok: false, code: "UNAVAILABLE", changed: [] };
  } catch (error) {
    console.error("[checkout] separate backend unavailable:", (error as Error).message);
    return { ok: false, code: "UNAVAILABLE", changed: [] };
  }
}

export { isFixable };
