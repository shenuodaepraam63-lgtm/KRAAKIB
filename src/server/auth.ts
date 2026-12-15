import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/server/integrations/supabase/server";
import { createBackendClient } from "@/server/integrations/backend-client";
import { getFallbackSession } from "@/server/auth/password-fallback";

export interface AdminSession {
  userId: string;
  email: string;
  role: "admin" | "owner";
}

/**
 * Resolves the admin session from, in order:
 *  1. the signed HttpOnly admin cookie (works without GoTrue), then
 *  2. a Supabase session, so existing logins keep working.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  // 1) Signed cookie — independent of GoTrue availability.
  const fallback = await getFallbackSession();
  if (fallback) {
    return {
      userId: fallback.userId,
      email: fallback.email,
      role: await resolveRole(fallback.userId),
    };
  }

  // 2) Supabase session.
  try {
    const supabase = await createServerSupabaseClient();
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return null;

    const profileDb = createBackendClient();
    const { data: profile } = await profileDb
      .from("admin_profiles")
      .select("id, email, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      const allowed = (process.env.ADMIN_EMAILS ?? "kraakib033@gmail.com")
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean);
      if (!allowed.includes((user.email ?? "").toLowerCase())) return null;
      return { userId: user.id, email: user.email ?? "", role: "admin" };
    }

    return {
      userId: profile.id,
      email: profile.email ?? user.email ?? "",
      role: (profile.role as "admin" | "owner") ?? "admin",
    };
  } catch {
    return null;
  }
});

async function resolveRole(userId: string): Promise<"admin" | "owner"> {
  try {
    const supabase = createBackendClient();
    const { data } = await supabase
      .from("admin_profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    return (data?.role as "admin" | "owner") ?? "owner";
  } catch {
    return "owner";
  }
}

/** Server-side authorization gate for admin pages and API routes. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
