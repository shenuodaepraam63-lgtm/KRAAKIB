import { revalidateSite } from "@/server/revalidate";
import { handleRoute, jsonOk, parseBody, requireAdminApi } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { settingsSchema } from "@/server/validators/admin";

export async function GET() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const supabase = createBackendClient();
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .order("key");
      if (error) throw new Error(error.message);
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/settings" }
  );
}

export async function PUT(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { values } = await parseBody(request, settingsSchema);
      const supabase = createBackendClient();
      const { error } = await supabase.from("site_settings").upsert(
        values.map((v) => ({
          key: v.key,
          value_ar: v.value_ar ?? null,
          value_en: v.value_en ?? null,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: "key" }
      );
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ updated: values.length });
    },
    { route: "/api/admin/settings", request }
  );
}
