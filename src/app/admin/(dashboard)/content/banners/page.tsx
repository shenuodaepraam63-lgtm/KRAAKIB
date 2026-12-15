import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { BannersManager } from "@/components/admin/banners-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { Banner } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  let banners: Banner[] = [];
  let error: string | null = null;
  try {
    const supabase = createBackendClient();
    const res = await supabase.from("banners").select("*").order("sort_order");
    banners = (res.data ?? []) as Banner[];
    error = res.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="الصور والبانرات"
        description="صورة الهيرو، الجاليري التحريري، وبانرات الكولكشن."
      />
      {error && <DataWarning what="البانرات" detail={error} />}
      <BannersManager banners={banners} />
    </div>
  );
}
