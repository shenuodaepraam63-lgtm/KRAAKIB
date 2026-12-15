import { revalidateSite } from "@/server/revalidate";
import { handleRoute, jsonOk, parseBody, requireAdminApi } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { shippingSchema } from "@/server/validators/admin";

/** The 27 governorates with their current fees — powers the admin editor. */
export async function GET() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("governorates")
        .select("code, name_ar, name_en, shipping_fee, sort_order")
        .order("sort_order");
      if (error) throw new Error(error.message);
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/shipping" }
  );
}

/** Saves every governorate fee in one shot (upsert by code). */
export async function PUT(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { items } = await parseBody(request, shippingSchema);
      const supabase = createAdminClient();
      const { error } = await supabase.from("governorates").upsert(
        items.map((item) => ({ code: item.code, shipping_fee: item.fee })),
        { onConflict: "code" }
      );
      if (error) throw new Error(error.message);
      // The cart quotes these fees — the storefront must re-render.
      await revalidateSite();
      return jsonOk({ updated: items.length });
    },
    { route: "/api/admin/shipping", request }
  );
}
