import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/server/integrations/supabase/env";
import { sessionSecretFingerprint } from "@/server/auth/password-fallback";

export const dynamic = "force-dynamic";

/**
 * Deployment self-check for the owner: verifies that the Supabase environment
 * is present and that this deployment can actually reach the auth service.
 * Never leaks secrets — only booleans and an error reason.
 */
export async function GET() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  const checks: Record<string, unknown> = {
    supabase_url_set: Boolean(url),
    supabase_url_looks_like_project: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
    publishable_key_set: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    secret_key_set: Boolean(process.env.SUPABASE_SECRET_KEY),
    site_url: process.env.NEXT_PUBLIC_SITE_URL ?? null,
    // Never expose admin addresses on a public endpoint — presence is enough.
    admin_allowlist_count: (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .filter((v) => v.trim()).length,
    admin_session_secret_set: Boolean(process.env.ADMIN_SESSION_SECRET),
    admin_session_secret_ok: (process.env.ADMIN_SESSION_SECRET ?? "").length >= 32,
    admin_session_fingerprint: sessionSecretFingerprint(),
  };

  let reachable: boolean | null = null;
  let reason: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const res = await fetch(`${url}/auth/v1/health`, {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      reachable = res.ok;
      if (!res.ok) reason = `HTTP ${res.status}`;
    } catch (e) {
      reachable = false;
      const err = e as { cause?: { code?: string }; message?: string };
      reason = err.cause?.code ?? err.message ?? "fetch failed";
    }
  }

  return NextResponse.json(
    {
      ok: Boolean(
        checks.publishable_key_set &&
        checks.secret_key_set &&
        checks.admin_session_secret_ok &&
        reachable
      ),
      checks,
      supabase_reachable: reachable,
      reason,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
