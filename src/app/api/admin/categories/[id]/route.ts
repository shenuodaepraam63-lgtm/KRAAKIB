import { revalidateSite } from "@/server/revalidate";
import {
  ApiError,
  handleRoute,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { categorySchema } from "@/server/validators/admin";
import { z } from "zod";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { id } = await params;
      if (!z.string().uuid().safeParse(id).success) throw new ApiError("INVALID_ID", 400);
      const input = await parseBody(request, categorySchema);
      const supabase = createBackendClient();
      const { error } = await supabase.from("categories").update(input).eq("id", id);
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ id });
    },
    { route: "/api/admin/categories/[id]", request }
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
      if (!z.string().uuid().safeParse(id).success) throw new ApiError("INVALID_ID", 400);
      const supabase = createBackendClient();
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw new Error(error.message);
      await revalidateSite();
      return jsonOk({ id });
    },
    { route: "/api/admin/categories/[id]", request: _request }
  );
}
