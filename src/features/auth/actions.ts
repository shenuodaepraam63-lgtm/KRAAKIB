"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/server/integrations/supabase/server";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { rateLimit } from "@/lib/rate-limit";
import {
  clearFallbackSession,
  setFallbackSession,
  verifyAdminPassword,
} from "@/server/auth/password-fallback";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6).max(128),
});

export type LoginState = { error?: string; detail?: string };

/**
 * Two layers: per-account (one address being hammered) and per-IP (credential
 * stuffing across addresses). 8 tries / 5 minutes per account.
 */
function tooManyAttempts(email: string, ip: string) {
  const byAccount = rateLimit(`login:acct:${email}`, 8, 5 * 60_000);
  const byIp = rateLimit(`login:ip:${ip}`, 20, 5 * 60_000);
  return !byAccount.ok || !byIp.ok;
}

async function auditBypassLogin(userId: string, email: string, reason: string) {
  try {
    const supabase = createAdminClient();
    await supabase.from("auth_fallback_log").insert({
      user_id: userId,
      username: email,
      reason: reason.slice(0, 300),
    });
  } catch {
    // Logging must never block the owner from getting in.
  }
}

export async function signInAdmin(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: "invalid_credentials" };

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";

  if (tooManyAttempts(parsed.data.email, ip)) return { error: "rate_limited" };

  // Authoritative check: bcrypt against auth.users, joined to admin_profiles so
  // only real admins pass. Pulses no GoTrue admin endpoint, which is what keeps
  // breaking (`Database error finding users`).
  const check = await verifyAdminPassword(parsed.data.email, parsed.data.password);

  if (check.status === "rejected") return { error: "invalid_credentials" };

  if (check.status === "unavailable") {
    return { error: "server_error", detail: check.reason };
  }

  const cookieSet = await setFallbackSession(check.userId, check.email);
  if (!cookieSet) {
    return {
      error: "missing_session_secret",
      detail: "ADMIN_SESSION_SECRET must be at least 32 characters",
    };
  }

  // Best effort: also obtain a GoTrue session so Supabase-backed admin features
  // keep their RLS identity. A failure here is not fatal.
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      await auditBypassLogin(check.userId, parsed.data.email, error.message);
    }
  } catch (e) {
    await auditBypassLogin(check.userId, parsed.data.email, (e as Error).message);
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  await clearFallbackSession();
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  } catch {
    // Signing out locally is enough.
  }
  redirect("/admin/login");
}
