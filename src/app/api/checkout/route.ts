import { NextResponse } from "next/server";
import { recordWhatsappClick } from "@/server/services/whatsapp";
import { checkoutSchema } from "@/server/validators/checkout";
import { prepareCheckout } from "@/server/services/checkout";
import { ApiError, handleRoute, parseBody } from "@/server/api-helpers";
import { MESSAGES } from "@/lib/messages";

export async function POST(request: Request) {
  const response = await handleRoute(
    async () => {
      const payload = await parseBody(request, checkoutSchema);
      const result = await prepareCheckout(payload, request);

      if (!result.ok) {
        // The visitor can fix these by editing the delivery form.
        if (
          result.code === "INVALID_PHONE" ||
          result.code === "INVALID_GOVERNORATE" ||
          result.code === "INVALID_DELIVERY"
        ) {
          throw new ApiError(result.code, 400);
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
  const remaining = request.headers.get("x-checkout-limit-remaining");
  const reset = request.headers.get("x-checkout-limit-reset");
  if (remaining !== null) response.headers.set("X-RateLimit-Remaining", remaining);
  if (reset !== null) response.headers.set("X-RateLimit-Reset", reset);
  return response;
}
