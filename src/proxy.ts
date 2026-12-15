import { createHash } from "node:crypto";
import { getServiceRoleJwt } from "@/server/integrations/service-token";
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

/**
 * Shared, atomic API quotas. Vercel functions do not share process memory, so
 * the authoritative counter is a small Supabase RPC; local route-specific
 * guards remain as a fast first layer for sensitive operations.
 */
type LimitResult = { allowed: boolean; remaining: number; retry_after_seconds: number };

function clientBucket(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const salt = process.env.ADMIN_SESSION_SECRET || "karakeeb-api-limit";
  const hash = createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
  const path = request.nextUrl.pathname;
  if (path === "/api/checkout") return { key: `checkout:${hash}`, limit: 3, seconds: 600 };
  if (path.startsWith("/api/admin/")) return { key: `admin:${hash}`, limit: 90, seconds: 60 };
  return { key: `api:${hash}`, limit: 180, seconds: 60 };
}

async function consumeLimit(request: NextRequest): Promise<LimitResult> {
  const bucket = clientBucket(request);
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !publishable) throw new Error("Rate-limit backend is not configured");
  const serviceJwt = getServiceRoleJwt();
  const response = await fetch(`${base}/functions/v1/kraakib-data/db`, {
    method: "POST",
    headers: {
      apikey: publishable,
      Authorization: `Bearer ${serviceJwt}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      operation: "rpc",
      name: "consume_api_rate_limit",
      args: {
        p_bucket_key: bucket.key,
        p_limit: bucket.limit,
        p_window_seconds: bucket.seconds,
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Rate-limit backend unavailable");
  const payload = await response.json();
  const data = payload.data;
  const result = Array.isArray(data) ? data[0] : data;
  if (!result || typeof result.allowed !== "boolean")
    throw new Error("Rate-limit response invalid");
  return result as LimitResult;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (!pathname.startsWith("/api/")) return intlMiddleware(request);

  try {
    const limited = await consumeLimit(request);
    if (!limited.allowed) {
      const retryAfter = Math.max(1, limited.retry_after_seconds);
      return NextResponse.json(
        { error: "RATE_LIMITED", retryAfterSeconds: retryAfter },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }
    return NextResponse.next();
  } catch {
    // Fail closed rather than silently disabling the global guard if its shared
    // counter is unavailable. The storefront's cached pages remain unaffected.
    return NextResponse.json(
      { error: "API_TEMPORARILY_UNAVAILABLE" },
      { status: 503, headers: { "Retry-After": "5", "Cache-Control": "no-store" } }
    );
  }
}

export const config = {
  matcher: ["/api/:path*", "/((?!api|_next|_vercel|admin|.*\\..*).*)"],
};
