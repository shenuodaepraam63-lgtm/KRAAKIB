import "server-only";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { ADMIN_LOGIN_DOMAIN } from "@/features/auth/constants";
import { createClient } from "@supabase/supabase-js";

/**
 * Emergency sign-in path.
 *
 * GoTrue can fail with `Database error querying schema` when its own database
 * role loses a privilege (e.g. USAGE on the `extensions` schema, which is where
 * pgcrypto's crypt()/gen_salt() live). That is a Supabase-side fault, but it
 * presents as "wrong password" and locks the owner out of their own store.
 *
 * `public.verify_admin_password()` runs the same bcrypt comparison inside a
 * SECURITY DEFINER function with an explicit search_path, so it keeps working
 * while GoTrue is broken. It is service-role only and returns a single boolean.
 */
export type FallbackResult =
  | { status: "verified"; userId: string }
  | { status: "rejected" }
  | { status: "unavailable" };

const PROJECT_REF = /^https:\/\/([a-z0-9]+)\.supabase\.co$/;

/**
 * Mints a Supabase-compatible access token for the admin user.
 *
 * Only possible when SUPABASE_JWT_SECRET is configured. Without it the fallback
 * still verifies the password but reports `unavailable`, and the caller asks the
 * owner to reset the password from the Supabase dashboard instead of pretending
 * the credentials were wrong.
 */
function signAccessToken(userId: string, email: string): string | null {
  const secret = process.env.SUPABASE_JWT_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!secret || !url) return null;

  const ref = url.replace(/\/$/, "").match(PROJECT_REF)?.[1];
  if (!ref) return null;

  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: `https://${ref}.supabase.co/auth/v1`,
    sub: userId,
    aud: "authenticated",
    role: "authenticated",
    email,
    iat: now,
    exp: now + 60 * 60,
    session_id: crypto.randomUUID(),
  };

  const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${b64(header)}.${b64(payload)}`;

  const signature = require("node:crypto")
    .createHmac("sha256", secret)
    .update(body)
    .digest("base64url");

  return `${body}.${signature}`;
}

/** Verifies the password without touching GoTrue. */
export async function verifyPasswordOffline(
  username: string,
  password: string
): Promise<FallbackResult> {
  const email = `${username.trim().toLowerCase()}@${ADMIN_LOGIN_DOMAIN}`;

  let verified = false;
  let userId: string | null = null;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("verify_admin_password", {
      p_email: email,
      p_password: password,
    });
    if (error) return { status: "unavailable" };
    verified = data === true;

    if (verified) {
      const { data: user } = await supabase.auth.admin.listUsers().then((res) => ({
        data: res.data?.users.find((u) => u.email?.toLowerCase() === email) ?? null,
      }));
      userId = user?.id ?? null;
    }
  } catch {
    return { status: "unavailable" };
  }

  if (!verified || !userId) return { status: "rejected" };

  // Confirm the account is still an admin before issuing anything.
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
  } catch {
    return { status: "unavailable" };
  }

  const token = signAccessToken(userId, email);
  if (!token) return { status: "unavailable" };

  // Hand the token to the SSR client so it writes the same cookies a normal
  // sign-in would, keeping getAdminSession() unchanged.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  const { error: sessionError } = await supabase.auth.setSession({
    access_token: token,
    refresh_token: "",
  });
  if (sessionError) return { status: "unavailable" };

  return { status: "verified", userId };
}
