import { handleRoute, jsonOk, requireAdminApi } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";

export const dynamic = "force-dynamic";

/** Newest first. `filter=open` hides what the owner already cleared. */
export async function GET(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const url = new URL(request.url);
      const openOnly = url.searchParams.get("filter") === "open";
      const limit = Math.min(Number(url.searchParams.get("limit") ?? 100) || 100, 300);

      const supabase = createBackendClient();
      let query = supabase
        .from("error_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (openOnly) query = query.eq("resolved", false);

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/errors", request }
  );
}
