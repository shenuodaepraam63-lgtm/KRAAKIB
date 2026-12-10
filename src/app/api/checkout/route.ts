import { NextResponse } from "next/server";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { createPublicClient } from "@/server/integrations/supabase/public";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { checkoutSchema } from "@/server/validators/checkout";
import { prepareCheckout } from "@/server/services/checkout";

const hits = new Map<string, { count: number; reset: number }>();

function rateLimit(key: string, limit = 12, windowMs = 60_000) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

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
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "INVALID_INPUT", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const result = await prepareCheckout(parsed.data);
  if (!result.ok) {
    const status = result.code === "EMPTY" ? 400 : 409;
    return NextResponse.json({ error: result.code, invalid: result.invalid }, { status });
  }

  const itemCount = parsed.data.items.reduce((s, i) => s + i.quantity, 0);
  await logClick(itemCount, result.subtotal, parsed.data.locale);

  return NextResponse.json({
    url: result.url,
    message: result.message,
    subtotal: result.subtotal,
    shippingFee: result.shippingFee,
    adjusted: result.adjusted,
  });
}
