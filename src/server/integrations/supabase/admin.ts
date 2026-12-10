import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv, getSecretKey } from "./env";

/**
 * Service-role client. Server only — bypasses RLS, so every caller
 * must run its own authorization check first.
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  return createClient(url, getSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
