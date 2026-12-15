import { PageHeader } from "@/components/admin/page-header";
import { ErrorsManager, type ErrorReport } from "@/components/admin/errors-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import { messageFor } from "@/lib/messages";

export const dynamic = "force-dynamic";

export default async function AdminErrorsPage() {
  let reports: ErrorReport[] = [];
  let loadError: string | null = null;

  try {
    const supabase = createBackendClient();
    const res = await supabase
      .from("error_reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (res.error) loadError = res.error.message;
    else reports = (res.data ?? []) as ErrorReport[];
  } catch {
    loadError = messageFor("DATABASE_DOWN", "ar");
  }

  return (
    <div>
      <PageHeader
        title="مشاكل الموقع"
        description="كل خطأ حقيقي بيحصل في الموقع بيتسجل هنا لوحده برقم مرجعي — الزايره بتشوف رسالة اعتذار بس، مش تفاصيل."
      />
      {loadError && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          {loadError.includes("relation") || loadError.includes("does not exist")
            ? "جدول تقارير الأخطاء لسه مش موجود في قاعدة البيانات."
            : messageFor("DATABASE_DOWN", "ar")}
        </p>
      )}
      <ErrorsManager initial={reports} loadError={loadError} />
    </div>
  );
}
