import { z } from "zod";
import { handleRoute, jsonOk, parseBody, requireAdminApi } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";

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
  return handleRoute(async () => {
    const session = await requireAdminApi();
    const { password } = await parseBody(request, schema);

    const supabase = createAdminClient();
    const { error } = await supabase.auth.admin.updateUserById(session.userId, {
      password,
    });
    if (error) throw new Error(error.message);

    return jsonOk({ updated: true, email: session.email });
  });
}
