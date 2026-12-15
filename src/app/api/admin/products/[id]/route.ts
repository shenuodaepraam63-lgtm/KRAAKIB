import { revalidateSite } from "@/server/revalidate";
import {
  ApiError,
  handleRoute,
  jsonError,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { productSchema } from "@/server/validators/admin";
import { z } from "zod";

const idSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { id } = await params;
      if (!idSchema.safeParse(id).success) throw new ApiError("INVALID_ID", 400);

      const input = await parseBody(request, productSchema);
      const supabase = createBackendClient();
      const { images, ...product } = input;

      const { error } = await supabase
        .from("products")
        .update({ ...product, compare_at_price: product.compare_at_price || null })
        .eq("id", id);
      if (error) {
        if (error.code === "23505") return jsonError("DUPLICATE_SLUG", 409);
        throw new Error(error.message);
      }

      await supabase.from("product_images").delete().eq("product_id", id);
      if (images.length) {
        await supabase.from("product_images").insert(
          images.map((url, index) => ({
            product_id: id,
            url,
            sort_order: index,
            alt_ar: product.name_ar,
            alt_en: product.name_en,
          }))
        );
      }
      await revalidateSite();

      return jsonOk({ id });
    },
    { route: "/api/admin/products/[id]", request }
  );
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { id } = await params;
      if (!idSchema.safeParse(id).success) throw new ApiError("INVALID_ID", 400);

      const supabase = createBackendClient();
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ id });
    },
    { route: "/api/admin/products/[id]", request: _request }
  );
}
