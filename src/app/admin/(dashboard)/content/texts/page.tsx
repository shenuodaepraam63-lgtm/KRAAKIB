import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { ContentEditor } from "@/components/admin/content-editor";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { SiteSetting } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminTextsPage() {
  let settings: SiteSetting[] = [];
  let error: string | null = null;
  try {
    const supabase = createBackendClient();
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
      {error && <DataWarning what="نصوص الموقع" detail={error} />}
      <ContentEditor settings={settings} />
    </div>
  );
}
