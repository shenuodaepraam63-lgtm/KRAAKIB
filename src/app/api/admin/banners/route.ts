import { handleRoute, jsonOk, parseBody, requireAdminApi } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { bannerSchema } from "@/server/validators/admin";

export async function GET() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .order("sort_order");
      if (error) throw new Error(error.message);
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/banners" }
  );
}

export async function POST(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const input = await parseBody(request, bannerSchema);
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("banners")
        .insert(input)
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return jsonOk({ id: data.id }, { status: 201 });
    },
    { route: "/api/admin/banners", request }
  );
}
