import { NextResponse } from "next/server";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { createPublicClient } from "@/server/integrations/supabase/public";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { checkoutSchema } from "@/server/validators/checkout";
import { prepareCheckout } from "@/server/services/checkout";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { ApiError, handleRoute, parseBody } from "@/server/api-helpers";
import { MESSAGES } from "@/lib/messages";

async function logClick(itemCount: number, subtotal: number, locale: string) {
  if (!canUseLiveData()) return;
  try {
    const client = process.env.SUPABASE_SECRET_KEY
      ? createAdminClient()
      : createPublicClient();
    await withTimeout(
      client
        .from("whatsapp_clicks")
        .insert({ item_count: itemCount, subtotal, locale })
        .then((res) => res),
      2500
    );
  } catch {
    // analytics must never block checkout
  }
}

export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const limited = rateLimit(clientKey(request, "checkout"), 12, 60_000);
      if (!limited.ok) {
        return NextResponse.json(
          {
            error: "RATE_LIMITED",
            message: MESSAGES.RATE_LIMITED.ar,
            retryAfterSeconds: limited.retryAfterSeconds,
          },
          { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } }
        );
      }

      const payload = await parseBody(request, checkoutSchema);

      const result = await prepareCheckout(payload);
      if (!result.ok) {
        // EMPTY / NOT_FOUND / UNAVAILABLE are all things the visitor can fix
        // by editing the bag, so they get a real sentence, not a code.
        throw new ApiError(
          result.code === "EMPTY" ? "EMPTY_CART" : "CART_UNAVAILABLE",
          409,
          {
            invalid: result.invalid,
          }
        );
      }

      const itemCount = payload.items.reduce((s, i) => s + i.quantity, 0);
      await logClick(itemCount, result.subtotal, payload.locale);

      return NextResponse.json({
        url: result.url,
        message: result.message,
        subtotal: result.subtotal,
        shippingFee: result.shippingFee,
        adjusted: result.adjusted,
      });
    },
    { route: "/api/checkout", request }
  );
}
