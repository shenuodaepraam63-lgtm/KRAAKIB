import { revalidateSite } from "@/server/revalidate";
import { handleRoute, jsonOk, requireAdminApi, parseBody } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { productSchema } from "@/server/validators/admin";

export async function GET() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const supabase = createBackendClient();
      const { data, error } = await supabase
        .from("products")
        .select("*, product_images(*), categories(name_ar, name_en)")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return jsonOk({ items: data ?? [] });
    },
    { route: "/api/admin/products" }
  );
}

export async function POST(request: Request) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const input = await parseBody(request, productSchema);
      const supabase = createBackendClient();

      const { images, ...product } = input;
      const { data, error } = await supabase
        .from("products")
        .insert({ ...product, compare_at_price: product.compare_at_price || null })
        .select("id")
        .single();
      if (error) {
        if (error.code === "23505")
          return jsonOk({ error: "DUPLICATE_SLUG" }, { status: 409 });
        throw new Error(error.message);
      }

      if (images.length) {
        await supabase.from("product_images").insert(
          images.map((url, index) => ({
            product_id: data.id,
            url,
            sort_order: index,
            alt_ar: product.name_ar,
            alt_en: product.name_en,
          }))
        );
      }

      await revalidateSite();
      return jsonOk({ id: data.id }, { status: 201 });
    },
    { route: "/api/admin/products", request }
  );
}
