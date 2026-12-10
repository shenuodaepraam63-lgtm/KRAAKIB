import { NextResponse } from "next/server";
import { z } from "zod";
import { handleRoute } from "@/server/api-helpers";
import { recordVisit } from "@/server/services/analytics";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  visitorId: z.string().min(6).max(64),
  path: z.string().max(300),
  locale: z.string().max(8).optional(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
  referrer: z.string().max(200).nullable().optional(),
  pageview: z.boolean().optional(),
});

/**
 * Fire-and-forget pageview beacon. Always answers 204 so the storefront never
 * shows an error for analytics — a failed count is our problem, not the
 * visitor's, and it is already reported through the normal error path.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      // Generous but bounded: a real visitor cannot page-view more than this.
      const limited = rateLimit(clientKey(request, "visit"), 60, 60_000);
      if (!limited.ok) return new NextResponse(null, { status: 204 });

      const parsed = bodySchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return new NextResponse(null, { status: 204 });

      await recordVisit(parsed.data, request.headers.get("user-agent"));
      return new NextResponse(null, { status: 204 });
    },
    { route: "/api/visit", request }
  );
}
