"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/server/integrations/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { verifyPasswordOffline } from "@/server/auth/password-fallback";
import { createAdminClient } from "@/server/integrations/supabase/admin";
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

/** Records that login had to bypass GoTrue, so the outage is visible later. */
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

/**
 * GoTrue returns 500 `Database error querying schema` when its own database role
 * is misconfigured — the credentials were fine, the auth service is broken.
 */
function isAuthServiceOutage(error: { status?: number; message?: string } | null) {
  if (!error) return false;
  if ((error.status ?? 0) >= 500) return true;
  return /database error|querying schema|unexpected_failure/i.test(error.message ?? "");
}

/** GoTrue error codes that mean "the credentials are wrong". */
const BAD_CREDENTIALS_CODES = new Set([
  "invalid_credentials",
  "invalid_grant",
  "invalid_login_credentials",
]);

/**
 * Two layers: per-username (catches one account being hammered) and per-IP
 * (catches credential stuffing across usernames). 8 tries / 5 minutes.
 */
function tooManyAttempts(username: string, ip: string) {
  const byUser = rateLimit(`login:user:${username}`, 8, 5 * 60_000);
  const byIp = rateLimit(`login:ip:${ip}`, 20, 5 * 60_000);
  return !byUser.ok || !byIp.ok;
}

/**
 * Distinguishes "the password is wrong" from "we could not reach Supabase".
 * Without this the UI reports bad credentials for every outage, which sends
 * the owner chasing a password problem that does not exist.
 */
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

export async function signInAdmin(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "invalid_credentials" };
  }

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";

  if (tooManyAttempts(parsed.data.username, ip)) {
    return { error: "rate_limited" };
  }

  let supabase;
  try {
    supabase = await createServerSupabaseClient();
  } catch (e) {
    return { error: "server_config", detail: (e as Error).message };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(parsed.data.username),
    password: parsed.data.password,
  });

  if (error) {
    if (isNetworkFailure(error)) {
      return {
        error: "network",
        detail: error.message || "Supabase unreachable",
      };
    }
    if (
      error.status === 400 &&
      (BAD_CREDENTIALS_CODES.has(error.code ?? "") || !error.code)
    ) {
      return { error: "invalid_credentials" };
    }
    return { error: "server_error", detail: error.message };
  }

  if (!data.user) return { error: "invalid_credentials" };

  // Authorization: the account must exist in admin_profiles. Accounts created
  // before the profile row was seeded are also accepted when they match
  // ADMIN_EMAIL, so the owner is never locked out by missing seed data.
  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    // The check itself failed (RLS/network), not the account.
    // Never lock the owner out because of a transient read error.
    if (!isNetworkFailure({ message: profileError.message })) {
      await supabase.auth.signOut();
      return { error: "server_error", detail: profileError.message };
    }
  }

  if (!profile) {
    const allowed = (process.env.ADMIN_EMAILS ?? "raheel@login.kraakib.app")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    if (!allowed.includes((data.user.email ?? "").toLowerCase())) {
      await supabase.auth.signOut();
      return { error: "not_authorized" };
    }
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
