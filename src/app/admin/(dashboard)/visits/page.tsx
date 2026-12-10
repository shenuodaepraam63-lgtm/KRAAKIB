import { PageHeader } from "@/components/admin/page-header";
import { TrafficPanel } from "@/components/admin/traffic-panel";
import { VisitsPanel } from "@/components/admin/visits-panel";
import { getAnalytics } from "@/server/services/analytics";

export const dynamic = "force-dynamic";

export default async function AdminVisitsPage() {
  const { aggregate, unavailable } = await getAnalytics();

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          title="الزيارات"
          description="كام واحد بيخش الموقع فعلًا — زوّار حقيقيين، مش عدد ضغطات."
        />
        <TrafficPanel aggregate={aggregate} unavailable={unavailable} days={60} />
      </div>

      <details className="border-line rounded-2xl border bg-white/60 p-4">
        <summary className="text-ink cursor-pointer text-sm font-semibold">
          سجل الجهاز ده (محفوظ في متصفحك بس)
        </summary>
        <p className="text-muted mt-2 mb-4 text-[11px] leading-relaxed">
          الجزء ده بيانات المتصفح اللي إنت فاتح منه اللوحة — مش زوار الموقع. مفيد لو عايزة
          تشوفي جلساتك إنت، ومعمول كمان كنسخة احتياطية لو قاعدة البيانات وقعت.
        </p>
        <VisitsPanel />
      </details>
    </div>
  );
}
