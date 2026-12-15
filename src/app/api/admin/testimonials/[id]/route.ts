import {
  ApiError,
  handleRoute,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { testimonialSchema } from "@/server/validators/admin";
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
      const input = await parseBody(request, testimonialSchema);
      const supabase = createBackendClient();
      const { error } = await supabase.from("testimonials").update(input).eq("id", id);
      if (error) throw new Error(error.message);
      return jsonOk({ id });
    },
    { route: "/api/admin/testimonials/[id]", request }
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
      const { error } = await supabase.from("testimonials").delete().eq("id", id);
      if (error) throw new Error(error.message);
      return jsonOk({ id });
    },
    { route: "/api/admin/testimonials/[id]", request: _request }
  );
}
