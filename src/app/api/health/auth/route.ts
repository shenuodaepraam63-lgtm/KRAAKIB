import { NextResponse } from "next/server";
import { requireDiagnostics } from "@/server/diagnostics";

export const dynamic = "force-dynamic";

/**
 * Deep auth probe. Vercel can reach Supabase even when the build sandbox
 * cannot, so this reports GoTrue's *own* response instead of us guessing.
 * Append ?probe=1 to also exercise a real token request (with a dummy
 * account, so it never touches the owner's real credentials).
 */
export async function GET(request: Request) {
  if (!(await requireDiagnostics())) {
    return NextResponse.json(
      { error: "NOT_FOUND" },
      { status: 404, headers: { "cache-control": "no-store" } }
    );
  }

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  const probe = new URL(request.url).searchParams.get("probe");

  const results: Record<string, unknown> = {};

  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    results.settings = { status: res.status, body: (await res.text()).slice(0, 300) };
  } catch (e) {
    results.settings = { error: (e as Error).message };
  }

  if (probe) {
    // A wrong password should answer 400 invalid_credentials.
    // A 500 here proves GoTrue itself is broken, not the credentials.
    try {
      const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: "probe@invalid.test", password: "x" }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      results.token = { status: res.status, body: (await res.text()).slice(0, 400) };
    } catch (e) {
      results.token = { error: (e as Error).message };
    }
  }

  return NextResponse.json(results, { headers: { "cache-control": "no-store" } });
}
