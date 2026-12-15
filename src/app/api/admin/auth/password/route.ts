import { z } from "zod";
import {
  ApiError,
  handleRoute,
  jsonOk,
  parseBody,
  requireAdminApi,
} from "@/server/api-helpers";
import { callAuthBackend } from "@/server/integrations/backend";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  password: z
    .string()
    .min(8, "كلمة المرور لازم 8 حروف على الأقل")
    .max(72, "الحد الأقصى 72 حرفاً"),
});

/**
 * Changes the signed-in admin password through GoTrue (admin API) instead of
 * writing `auth.users.encrypted_password` by hand. GoTrue owns password
 * validation, hashing (bcrypt) and session revocation.
 */
export async function PUT(request: Request) {
  return handleRoute(
    async () => {
      const session = await requireAdminApi();

      const limited = rateLimit(clientKey(request, "password"), 5, 10 * 60_000);
      if (!limited.ok) throw new ApiError("RATE_LIMITED", 429);

      const { password } = await parseBody(request, schema);

      const response = await callAuthBackend("password", {
        method: "POST",
        body: JSON.stringify({ userId: session.userId, password }),
      });
      if (!response.ok) throw new Error("Auth backend rejected password update");

      return jsonOk({ updated: true, email: session.email });
    },
    { route: "/api/admin/auth/password", request }
  );
}
