import { NextResponse } from "next/server";
import { z } from "zod";
import { handleRoute, jsonError, parseBody } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData } from "@/server/services/fallback";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { MESSAGES } from "@/lib/messages";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  locale: z.enum(["ar", "en"]).optional(),
  source: z.string().max(60).optional(),
});

/**
 * Real newsletter signup. The form used to flip to "subscribed" without
 * sending anything anywhere — the customer was told a lie and the address was
 * thrown away. Now the address is stored (admin-readable) or the visitor is
 * told it failed.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const limited = rateLimit(clientKey(request, "subscribe"), 10, 10 * 60_000);
      if (!limited.ok) return jsonError("RATE_LIMITED", 429);

      const input = await parseBody(request, schema);
      if (!canUseLiveData()) return jsonError("SERVER_ERROR", 503);

      const supabase = createBackendClient();
      // The unique index is on lower(email), so "already subscribed" is not an
      // error the customer should see — they asked to be on the list, they are.
      const { error } = await supabase.from("subscribers").insert({
        email: input.email,
        locale: input.locale ?? "ar",
        source: input.source ?? "footer",
        is_active: true,
      });

      // A refused connection is not "the email was bad" — it is our problem,
      // and the visitor gets the plain apology rather than a false rejection.
      if (error && error.code !== "23505") throw new Error(error.message);
      return NextResponse.json({ subscribed: true });
    },
    { route: "/api/subscribe", request }
  );
}
