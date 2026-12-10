import { handleRoute, jsonOk, requireAdminApi } from "@/server/api-helpers";
import { revalidateSite } from "@/server/revalidate";

/** Flushes the cached storefront after an admin edit. */
export async function POST() {
  return handleRoute(
    async () => {
      await requireAdminApi();
      await revalidateSite();
      return jsonOk({ revalidated: true });
    },
    { route: "/api/admin/settings/revalidate" }
  );
}
