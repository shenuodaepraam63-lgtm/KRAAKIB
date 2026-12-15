import { revalidateSite } from "@/server/revalidate";
import { handleRoute, jsonOk, parseBody, requireAdminApi } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { categorySchema } from "@/server/validators/admin";

export async function GET() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const supabase = createBackendClient();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order");
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/categories" }
  );
}

export async function POST(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const input = await parseBody(request, categorySchema);
      const supabase = createBackendClient();
      const { data, error } = await supabase
        .from("categories")
        .insert(input)
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ id: data.id }, { status: 201 });
    },
    { route: "/api/admin/categories", request }
  );
}
