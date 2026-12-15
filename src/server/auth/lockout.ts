import "server-only";
import { createBackendClient } from "@/server/integrations/backend-client";

/**
 * Durable brute-force lockout for the admin login.
 *
 * The in-memory limiter in `lib/rate-limit.ts` is per-instance and resets when a
 * serverless function cold-starts, so an attacker spreading attempts across
 * instances could bypass it. This one is stored in Postgres and therefore
 * survives restarts and applies across every instance.
 *
 * Policy:
 *   - 5 failed attempts for the same address in 15 minutes -> 15 minute lock
 *   - 20 failed attempts from the same IP in 15 minutes   -> 15 minute lock
 */

const WINDOW_MINUTES = 15;
const MAX_PER_EMAIL = 5;
const MAX_PER_IP = 20;

export type LockoutState = { locked: boolean; retryAfterSeconds: number };

const UNLOCKED: LockoutState = { locked: false, retryAfterSeconds: 0 };

export async function checkLockout(email: string, ip: string): Promise<LockoutState> {
  try {
    const supabase = createBackendClient();
    const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();

    const [{ count: emailFails }, { count: ipFails }] = await Promise.all([
      supabase
        .from("admin_login_attempts")
        .select("id", { count: "exact", head: true })
        .ilike("email", email)
        .eq("succeeded", false)
        .gte("created_at", since),
      supabase
        .from("admin_login_attempts")
        .select("id", { count: "exact", head: true })
        .eq("ip", ip)
        .eq("succeeded", false)
        .gte("created_at", since),
    ]);

    if ((emailFails ?? 0) >= MAX_PER_EMAIL || (ipFails ?? 0) >= MAX_PER_IP) {
      return { locked: true, retryAfterSeconds: WINDOW_MINUTES * 60 };
    }
    return UNLOCKED;
  } catch {
    // Never lock the owner out because the audit table is unreachable; the
    // in-memory limiter still applies in that case.
    return UNLOCKED;
  }
}

export async function recordAttempt(
  email: string,
  ip: string,
  succeeded: boolean
): Promise<void> {
  try {
    const supabase = createBackendClient();
    await supabase.from("admin_login_attempts").insert({ email, ip, succeeded });

    // A successful sign-in clears that address's failure history.
    if (succeeded) {
      await supabase
        .from("admin_login_attempts")
        .delete()
        .ilike("email", email)
        .eq("succeeded", false);
    }
  } catch {
    // Auditing must never block or break authentication.
  }
}

/** Housekeeping: drop attempts older than a day. */
export async function pruneAttempts(): Promise<void> {
  try {
    const supabase = createBackendClient();
    const cutoff = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
    await supabase.from("admin_login_attempts").delete().lt("created_at", cutoff);
  } catch {
    // ignore
  }
}
