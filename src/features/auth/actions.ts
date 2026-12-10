"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/server/integrations/supabase/server";
import { ADMIN_USERNAME_PATTERN, usernameToEmail } from "./constants";

const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(ADMIN_USERNAME_PATTERN, "invalid_username"),
  password: z.string().min(6).max(128),
});

export type LoginState = { error?: string };

const attempts = new Map<string, { count: number; reset: number }>();

function tooManyAttempts(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + 5 * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 8;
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

  if (tooManyAttempts(parsed.data.username)) {
    return { error: "rate_limited" };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(parsed.data.username),
    password: parsed.data.password,
  });

  if (error || !data.user) return { error: "invalid_credentials" };

  // Authorization check: the account must exist in admin_profiles.
  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile) {
    await supabase.auth.signOut();
    return { error: "not_authorized" };
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
