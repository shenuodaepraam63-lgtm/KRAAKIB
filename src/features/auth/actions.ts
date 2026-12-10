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
import { ADMIN_USERNAME_PATTERN, usernameToEmail } from "./constants";

const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(ADMIN_USERNAME_PATTERN, "invalid_username"),
  password: z.string().min(6).max(128),
});

export type LoginState = { error?: string; detail?: string };

/** GoTrue error codes that mean "the credentials are wrong". */
const BAD_CREDENTIALS_CODES = new Set([
  "invalid_credentials",
  "invalid_grant",
  "invalid_login_credentials",
]);

function isNetworkFailure(
  error: { name?: string; status?: number; message?: string } | null
) {
  if (!error) return false;
  if (error.name === "AuthRetryableFetchError") return true;
  if (error.status === 0) return true;
  return /fetch failed|failed to fetch|network|ENOTFOUND|ECONNRESET|ETIMEDOUT|EAI_AGAIN/i.test(
    error.message ?? ""
  );
}

/**
 * Two layers: per-username (one account being hammered) and per-IP (credential
 * stuffing across usernames). 8 tries / 5 minutes.
 */
function tooManyAttempts(username: string, ip: string) {
  const byUser = rateLimit(`login:user:${username}`, 8, 5 * 60_000);
  const byIp = rateLimit(`login:ip:${ip}`, 20, 5 * 60_000);
  return !byUser.ok || !byIp.ok;
}

async function auditFallbackLogin(userId: string, username: string, reason: string) {
  try {
    const supabase = createAdminClient();
    await supabase.from("auth_fallback_log").insert({
      user_id: userId,
      username,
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
    username: formData.get("username"),
    password: formData.get("password"),
  });

  if (!parsed.success) return { error: "invalid_credentials" };

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";

  if (tooManyAttempts(parsed.data.username, ip)) return { error: "rate_limited" };

  // 1) Verify the password against auth.users bcrypt directly. This is the
  //    authoritative check and keeps working while GoTrue is down.
  const check = await verifyAdminPassword(parsed.data.username, parsed.data.password);

  if (check.status === "rejected") return { error: "invalid_credentials" };

  if (check.status === "verified") {
    const signedCookie = await setFallbackSession(check.userId, check.email);
    if (!signedCookie) {
      return {
        error: "missing_session_secret",
        detail: "ADMIN_SESSION_SECRET must be at least 32 characters",
      };
    }

    // 2) Best effort: also obtain a GoTrue session so Supabase-backed admin
    //    features keep their RLS identity. Failure here is not fatal.
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signInWithPassword({
        email: usernameToEmail(parsed.data.username),
        password: parsed.data.password,
      });
    } catch {
      await auditFallbackLogin(check.userId, parsed.data.username, "gotrue-unavailable");
    }

    redirect("/admin");
  }

  // 3) The offline check itself failed (database unreachable / bad secret).
  return { error: "server_error", detail: check.reason };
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
