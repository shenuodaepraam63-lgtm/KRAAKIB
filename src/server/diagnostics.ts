import "server-only";
import { getAdminSession } from "@/server/auth";

/**
 * Diagnostics expose deployment internals, so they are admin-only. In
 * development they are open so the owner can debug a local build quickly.
 */
export async function requireDiagnostics(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return true;
  const session = await getAdminSession();
  return Boolean(session);
}
