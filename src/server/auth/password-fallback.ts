import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createBackendClient } from "@/server/integrations/backend-client";

/**
 * Owner sign-in that does not depend on GoTrue's admin API.
 *
 * GoTrue returns 500s (`Database error querying schema`,
 * `Database error finding users`) because its internal state is broken. Those
 * errors come from the GoTrue admin endpoints — crucially, `listUsers()` — so we
 * never call them. Everything below is plain SQL against `auth.users` via the
 * service role:
 *
 *   verify_admin_password() -> bcrypt check + user id in one round trip
 *   signed HttpOnly cookie  -> our own session, no GoTrue involvement
 */

export const ADMIN_COOKIE = "kraakib_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface FallbackSession {
  userId: string;
  email: string;
  expiresAt: number;
}

function secret(): string | null {
  const value = process.env.ADMIN_SESSION_SECRET;
  // A short/absent secret must never silently weaken the signature.
  return value && value.length >= 32 ? value : null;
}

function sign(payload: string): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function createSessionToken(userId: string, email: string): string | null {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ userId, email, expiresAt })).toString(
    "base64url"
  );
  const signature = sign(payload);
  if (!signature) return null;
  return `${payload}.${signature}`;
}

export function readSessionToken(token: string | undefined): FallbackSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  if (!expected) return null;

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  // Length check first: timingSafeEqual throws on mismatched lengths.
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString()
    ) as FallbackSession;
    if (!parsed.userId || !parsed.expiresAt) return null;
    if (parsed.expiresAt * 1000 < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getFallbackSession(): Promise<FallbackSession | null> {
  const store = await cookies();
  return readSessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function setFallbackSession(
  userId: string,
  email: string
): Promise<boolean> {
  const token = createSessionToken(userId, email);
  if (!token) return false;
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

export async function clearFallbackSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export type VerifyResult =
  | { status: "verified"; userId: string; email: string }
  | { status: "rejected" }
  | { status: "unavailable"; reason: string };

/**
 * Verifies an email/password pair against `auth.users` and returns the user id.
 * No GoTrue admin API is touched, so it keeps working while GoTrue is broken.
 */
export async function verifyAdminPassword(
  email: string,
  password: string
): Promise<VerifyResult> {
  const normalized = email.trim().toLowerCase();

  try {
    const supabase = createBackendClient();

    // One round trip: bcrypt check plus the user row, joined to the profile so
    // a valid password for a non-admin account can never mint an admin cookie.
    const { data, error } = await supabase.rpc("verify_admin_credentials", {
      p_email: normalized,
      p_password: password,
    });
    if (error) return { status: "unavailable", reason: error.message };

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.user_id) return { status: "rejected" };

    return { status: "verified", userId: row.user_id, email: normalized };
  } catch (e) {
    return { status: "unavailable", reason: (e as Error).message };
  }
}

/** Non-secret fingerprint so /api/health can prove the secret is configured. */
export function sessionSecretFingerprint(): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update("fingerprint").digest("hex").slice(0, 8);
}
