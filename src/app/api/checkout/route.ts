import { NextResponse } from "next/server";
import { recordWhatsappClick } from "@/server/services/whatsapp";
import { checkoutSchema } from "@/server/validators/checkout";
import { prepareCheckout } from "@/server/services/checkout";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { ApiError, handleRoute, parseBody } from "@/server/api-helpers";
import { MESSAGES } from "@/lib/messages";

export async function POST(request: Request) {
  return handleRoute(
    async () => {
      // Bound checkout attempts per client. Attempts (including rejected
      // price/stock checks) count, preventing repeated probing from bypassing
      // the cap. This is an in-memory per-instance limit, like other limits.
      const limited = rateLimit(clientKey(request, "checkout"), 3, 10 * 60_000);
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
      const result = await prepareCheckout(payload, request);

      if (!result.ok) {
        if (result.code === "RATE_LIMITED") {
          return NextResponse.json(
            {
              error: "RATE_LIMITED",
              message: MESSAGES.RATE_LIMITED.ar,
              retryAfterSeconds: 600,
            },
            {
              status: 429,
              headers: { "Retry-After": "600", "Cache-Control": "no-store" },
            }
          );
        }
        // Nothing was created and nothing opened: the customer must see the
        // new price (or the stock limit) and confirm before we continue.
        if (result.code === "PRICE_CHANGED" || result.code === "STOCK") {
          return NextResponse.json(
            {
              error: result.code,
              message:
                result.code === "PRICE_CHANGED"
                  ? MESSAGES.PRICE_CHANGED.ar
                  : MESSAGES.STOCK_CHANGED.ar,
              changed: result.changed,
            },
            { status: 409, headers: { "Cache-Control": "no-store" } }
          );
        }

        throw new ApiError(
          result.code === "EMPTY" ? "EMPTY_CART" : "CART_UNAVAILABLE",
          409,
          { changed: result.changed }
        );
      }

      // The cart hand-off is the most valuable click to know about: someone who
      // built a bag and actually went to message.
      await recordWhatsappClick(
        {
          source: "cart",
          itemCount: payload.items.reduce((s, i) => s + i.quantity, 0),
          subtotal: result.subtotal,
          locale: payload.locale,
        },
        request.headers.get("user-agent")
      );

      return NextResponse.json(
        {
          reference: result.reference,
          url: result.url,
          message: result.message,
          subtotal: result.subtotal,
          shippingFee: result.shippingFee,
          adjusted: result.adjusted,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    },
    { route: "/api/checkout", request }
  );
}
