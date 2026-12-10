import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/server/integrations/supabase/server";

export interface AdminSession {
  userId: string;
  email: string;
  role: "admin" | "owner";
}

/** Reads the current admin session and verifies the admin_profiles entry. */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const supabase = await createServerSupabaseClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;
  return {
    userId: profile.id,
    email: profile.email ?? user.email ?? "",
    role: (profile.role as "admin" | "owner") ?? "admin",
  };
});

/** Server-side authorization gate for admin pages and API routes. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
