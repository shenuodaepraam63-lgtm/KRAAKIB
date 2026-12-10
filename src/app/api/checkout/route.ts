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

      // The cart hand-off is the most valuable click to know about: someone who
      // built a bag and actually went to message. Recorded here, on the server,
      // so popup blockers cannot lose it.
      const itemCount = payload.items.reduce((s, i) => s + i.quantity, 0);
      await recordWhatsappClick(
        {
          source: "cart",
          itemCount,
          subtotal: result.subtotal,
          locale: payload.locale,
        },
        request.headers.get("user-agent")
      );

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
