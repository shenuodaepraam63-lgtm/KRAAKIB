import { NextResponse } from "next/server";
import { z } from "zod";
import { handleRoute } from "@/server/api-helpers";
import { recordWhatsappClick, WHATSAPP_SOURCES } from "@/server/services/whatsapp";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  source: z.enum(WHATSAPP_SOURCES),
  path: z.string().max(300).optional(),
  locale: z.string().max(8).optional(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
  itemCount: z.number().int().min(0).max(999).optional(),
  subtotal: z.number().min(0).max(10_000_000).optional(),
});

/**
 * Fire-and-forget click beacon. Always 204: a failed count is our problem, and
 * the visitor must still open WhatsApp.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const limited = rateLimit(clientKey(request, "wa-click"), 40, 60_000);
      if (!limited.ok) return new NextResponse(null, { status: 204 });

      const parsed = bodySchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return new NextResponse(null, { status: 204 });

      await recordWhatsappClick(parsed.data, request.headers.get("user-agent"));
      return new NextResponse(null, { status: 204 });
    },
    { route: "/api/whatsapp-click", request }
  );
}
