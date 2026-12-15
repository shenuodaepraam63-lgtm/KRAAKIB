import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { SettingsManager } from "@/components/admin/settings-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { SiteSetting } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  let settings: SiteSetting[] = [];
  let error: string | null = null;
  try {
    const supabase = createBackendClient();
    const res = await supabase.from("site_settings").select("*").order("key");
    settings = (res.data ?? []) as SiteSetting[];
    error = res.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="الإعدادات"
        description="رقم واتساب، الشحن، السوشيال ميديا، ونصوص الموقع."
      />
      {error && <DataWarning what="الإعدادات" detail={error} />}
      <SettingsManager settings={settings} />
    </div>
  );
}
