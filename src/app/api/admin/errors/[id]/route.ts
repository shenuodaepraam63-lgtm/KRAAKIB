import { z } from "zod";
import {
  ApiError,
  handleRoute,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";

const patchSchema = z.object({ resolved: z.boolean() });

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { id } = await params;
      if (!z.string().uuid().safeParse(id).success)
        throw new ApiError("INVALID_INPUT", 400);
      const input = await parseBody(request, patchSchema);

      const supabase = createBackendClient();
      const { error } = await supabase
        .from("error_reports")
        .update({ resolved: input.resolved })
        .eq("id", id);
      if (error) throw new Error(error.message);
      return jsonOk({ id, resolved: input.resolved });
    },
    { route: "/api/admin/errors/[id]", request }
  );
}
