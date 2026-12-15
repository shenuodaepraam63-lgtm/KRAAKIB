import {
  ApiError,
  handleRoute,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { setOrderStatus } from "@/server/services/orders";
import { orderStatusSchema } from "@/server/validators/admin";
import { z } from "zod";

/**
 * Moves an order between the three baskets the owner works from:
 * قيد الانتظار → تم / ملغي, and back if she changes her mind.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleRoute(
    async () => {
      await requireAdminApi();
      const { id } = await params;
      if (!z.string().uuid().safeParse(id).success) throw new ApiError("INVALID_ID", 400);
      const { status } = await parseBody(request, orderStatusSchema);
      await setOrderStatus(id, status);
      return jsonOk({ id, status });
    },
    { route: "/api/admin/orders/[id]", request }
  );
}
