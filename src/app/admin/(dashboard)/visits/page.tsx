import { PageHeader } from "@/components/admin/page-header";
import { VisitsPanel } from "@/components/admin/visits-panel";

export const dynamic = "force-dynamic";

export default function AdminVisitsPage() {
  return (
    <div>
      <PageHeader
        title="زياراتك"
        description="سجل زيارات هذا الجهاز — محفوظ في متصفحك فقط (localStorage) ولا يُرسَل لأي سيرفر."
      />
      <VisitsPanel />
    </div>
  );
}
