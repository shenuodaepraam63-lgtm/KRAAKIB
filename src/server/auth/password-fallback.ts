import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { ADMIN_LOGIN_DOMAIN } from "@/features/auth/constants";

/**
 * Owner sign-in that does not depend on GoTrue.
 *
 * GoTrue can return 500 `Database error querying schema` when its own internal
 * database role/state is wrong. That is Supabase-side, outside our reach, and it
 * locked the owner out of their own store. Admin authentication is therefore done
 * here: bcrypt is verified by `public.verify_admin_password()`, and the session is
 * a signed, HttpOnly cookie that only this server can mint.
 *
 * Storefront/buyer flows are untouched — there is no customer auth by design.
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

/** Reads the signed admin cookie (server-only). */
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
 * Verifies an admin password directly against `auth.users` bcrypt, then checks
 * authorization. Never throws.
 */
export async function verifyAdminPassword(
  username: string,
  password: string
): Promise<VerifyResult> {
  const email = `${username.trim().toLowerCase()}@${ADMIN_LOGIN_DOMAIN}`;

  let verified: boolean;
  let userId: string | null = null;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("verify_admin_password", {
      p_email: email,
      p_password: password,
    });
    if (error) return { status: "unavailable", reason: error.message };
    verified = data === true;

    if (!verified) return { status: "rejected" };

    const { data: list, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) return { status: "unavailable", reason: listError.message };
    userId = list?.users.find((u) => u.email?.toLowerCase() === email)?.id ?? null;
  } catch (e) {
    return { status: "unavailable", reason: (e as Error).message };
  }

  if (!userId) return { status: "rejected" };

  // Authorization: must be a registered admin (or explicitly allow-listed).
  try {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    const allowed = (process.env.ADMIN_EMAILS ?? "raheel@login.kraakib.app")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);

    if (!profile && !allowed.includes(email)) return { status: "rejected" };
  } catch (e) {
    return { status: "unavailable", reason: (e as Error).message };
  }

  return { status: "verified", userId, email };
}

/** Non-secret fingerprint so /api/health can prove the secret is configured. */
export function sessionSecretFingerprint(): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update("fingerprint").digest("hex").slice(0, 8);
}

export function newSessionId(): string {
  return randomUUID();
}
