import { PageHeader } from "@/components/admin/page-header";
import { PasswordForm } from "@/components/admin/password-form";
import { getAdminSession } from "@/server/auth";
import { HealthCheck } from "@/components/admin/health-check";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage() {
  const session = await getAdminSession();

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader
        title="الأمان والحساب"
        description="تغيير كلمة المرور والتأكد من اتصال السيرفر بقاعدة البيانات."
      />

      <div className="border-line rounded-xl border bg-white p-5">
        <h2 className="text-ink text-[15px] font-semibold">تغيير كلمة المرور</h2>
        <p className="text-muted mt-1 text-[12px]">
          الحساب: <code dir="ltr">{session?.email}</code>
        </p>
        <PasswordForm />
      </div>

      <div className="border-line rounded-xl border bg-white p-5">
        <h2 className="text-ink text-[15px] font-semibold">فحص الاتصال</h2>
        <p className="text-muted mt-1 mb-3 text-[12px]">
          بيوضح لو متغيّرات البيئة على السيرفر ناقصة أو لو Supabase مش متاح.
        </p>
        <HealthCheck />
      </div>
    </div>
  );
}
