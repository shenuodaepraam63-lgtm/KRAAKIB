import { PageHeader } from "@/components/admin/page-header";
import { BannersManager } from "@/components/admin/banners-manager";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import type { Banner } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  let banners: Banner[] = [];
  let error: string | null = null;
  try {
    const supabase = createAdminClient();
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
      {error && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر الاتصال بقاعدة البيانات: {error}
        </p>
      )}
      <BannersManager banners={banners} />
    </div>
  );
}
