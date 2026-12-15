import { ApiError, handleRoute, jsonOk, requireAdminApi } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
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
      let raw: unknown;
      try {
        raw = await request.json();
      } catch {
        throw new ApiError("INVALID_JSON", 400);
      }
      // Moderation action: `{ status: "pending" | "published" | "rejected" }`
      // travels alone; anything else must be the full testimonial payload
      // (whose zod schema strips `status`/`phone`, so an edit never
      // re-publishes or exposes anything by accident).
      const statusOnly = z
        .object({ status: z.enum(["pending", "published", "rejected"]) })
        .safeParse(raw);
      const input = statusOnly.success ? statusOnly.data : testimonialSchema.parse(raw);
      const supabase = createAdminClient();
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
      const supabase = createAdminClient();
      const { error } = await supabase.from("testimonials").delete().eq("id", id);
      if (error) throw new Error(error.message);
      return jsonOk({ id });
    },
    { route: "/api/admin/testimonials/[id]", request: _request }
  );
}
