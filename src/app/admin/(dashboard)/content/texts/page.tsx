import { PageHeader } from "@/components/admin/page-header";
import { ContentEditor } from "@/components/admin/content-editor";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import type { SiteSetting } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminTextsPage() {
  let settings: SiteSetting[] = [];
  let error: string | null = null;
  try {
    const supabase = createAdminClient();
    const res = await supabase.from("site_settings").select("*");
    settings = (res.data ?? []) as SiteSetting[];
    error = res.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="نصوص الموقع"
        description="عدّل أي كلام بالعربي والإنجليزي — الحفظ بيظهر على الموقع فوراً."
      />
      {error && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر الاتصال بقاعدة البيانات من هذه البيئة: {error}. الإدارة بتشتغل لايف
          على Vercel.
        </p>
      )}
      <ContentEditor settings={settings} />
    </div>
  );
}
