import { createHmac } from "node:crypto";

/**
 * Build an Edge Functions service-role bearer token. Prefer the legacy service
 * role JWT when configured; otherwise sign a short-lived service_role JWT with
 * the project's server-only JWT secret. Never use a publishable/secret API key
 * as the bearer token: Edge Functions with verify_jwt require a signed JWT.
 */
export function getServiceRoleJwt(): string {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) return serviceRoleKey;

  const jwtSecret = process.env.SUPABASE_JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY or SUPABASE_JWT_SECRET is required");
  }

  const now = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    iss: "supabase",
    role: "service_role",
    iat: now,
    exp: now + 60,
  })}`;
  const signature = createHmac("sha256", jwtSecret).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}
