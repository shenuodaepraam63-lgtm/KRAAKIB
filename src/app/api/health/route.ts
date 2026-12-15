import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/server/integrations/supabase/env";
import { sessionSecretFingerprint } from "@/server/auth/password-fallback";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

/**
 * Health check.
 *
 * Anonymous callers get a single boolean: naming which environment variables are
 * present (or fingerprinting a secret) hands an attacker a map of the
 * deployment, so the detailed report is reserved for an admin session.
 */
export async function GET() {
  let reachable = false;
  try {
    if (isSupabaseConfigured()) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        { auth: { persistSession: false } }
      );
      const { error } = await supabase
        .from("site_settings")
        .select("key", { head: true, count: "exact" })
        .limit(1);
      reachable = !error;
    }
  } catch {
    reachable = false;
  }

  if (!reachable) {
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { "cache-control": "no-store" } }
    );
  }

  const { getAdminSession } = await import("@/server/auth");
  const session = await getAdminSession().catch(() => null);

  // Anonymous: nothing about the deployment.
  if (!session) {
    return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  }

  // Admin: the full picture, which is what makes debugging possible.
  return NextResponse.json(
    {
      ok: true,
      checks: {
        supabase_url_set: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        supabase_url_looks_like_project: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(
          (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")
        ),
        publishable_key_set: Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
        secret_key_set: Boolean(process.env.SUPABASE_SECRET_KEY),
        site_url: process.env.NEXT_PUBLIC_SITE_URL ?? null,
        admin_allowlist_count: (process.env.ADMIN_EMAILS ?? "")
          .split(",")
          .filter((v) => v.trim()).length,
        admin_session_secret_ok: (process.env.ADMIN_SESSION_SECRET ?? "").length >= 32,
        admin_session_fingerprint: sessionSecretFingerprint(),
      },
    },
    { headers: { "cache-control": "no-store" } }
  );
}
