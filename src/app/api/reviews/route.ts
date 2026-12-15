import { NextResponse } from "next/server";
import { handleRoute, jsonError, parseBody } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { canUseLiveData } from "@/server/services/fallback";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { reviewSchema } from "@/server/validators/reviews";

/**
 * Public review submission. Reviews land as `status = "pending"` and only
 * reach the storefront after an admin publishes them. The phone number stays
 * on the row for moderation and is never selected by the public queries.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const limited = rateLimit(clientKey(request, "review"), 5, 10 * 60_000);
      if (!limited.ok) return jsonError("RATE_LIMITED", 429);

      const input = await parseBody(request, reviewSchema);
      if (!canUseLiveData()) return jsonError("SERVER_ERROR", 503);

      const supabase = createAdminClient();
      const { error } = await supabase.from("testimonials").insert({
        name_ar: input.name,
        name_en: null,
        message_ar: input.message,
        message_en: null,
        rating: input.rating,
        phone: input.phone,
        status: "pending",
        is_active: true,
        sort_order: 0,
      });
      if (error) throw new Error(error.message);

      return NextResponse.json({ ok: true, status: "pending" });
    },
    { route: "/api/reviews", request }
  );
}
