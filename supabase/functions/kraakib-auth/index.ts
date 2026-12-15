// @ts-nocheck
// Privileged Auth operations exposed only to server callers carrying the
// service-role JWT. Next.js performs its own signed-admin-session check first.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
const out = (v: unknown, s = 200) =>
  new Response(JSON.stringify(v), {
    status: s,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return out({ error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    const path = new URL(req.url).pathname;
    if (!path.endsWith("/password")) return out({ error: "NOT_FOUND" }, 404);
    const body = await req.json();
    if (
      typeof body.userId !== "string" ||
      !/^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(
        body.userId
      ) ||
      typeof body.password !== "string" ||
      body.password.length < 8 ||
      body.password.length > 72
    )
      return out({ error: "INVALID_INPUT" }, 400);
    const { error } = await admin.auth.admin.updateUserById(body.userId, {
      password: body.password,
    });
    return error ? out({ error: "AUTH_UPDATE_FAILED" }, 502) : out({ updated: true });
  } catch (e) {
    console.error("[kraakib-auth]", (e as Error)?.message ?? e);
    return out({ error: "SERVER_ERROR" }, 500);
  }
});
