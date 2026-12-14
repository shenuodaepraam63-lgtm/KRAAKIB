import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth";
import { LoginForm } from "@/components/admin/login-form";
import { Mascot } from "@/components/storefront/mascot";
import { getSettings, settingValue } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const settings = await getSettings();
  const mascot = settingValue(settings, "mascot_image", "en");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="bg-turquoise/25 pointer-events-none absolute -end-24 -top-24 size-80 rounded-full blur-3xl" />
      <div className="bg-pink/25 pointer-events-none absolute -start-24 bottom-0 size-72 rounded-full blur-3xl" />

      <div className="border-line shadow-lift relative w-full max-w-md rounded-[2rem] border bg-white p-8">
        <div className="flex flex-col items-center text-center">
          <Mascot src={mascot} size={96} floating />
          <h1 className="text-ink mt-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.16em]">
            {settingValue(settings, "brand_name", "en")}
          </h1>
          <p className="text-teddy mt-1 text-xs tracking-[0.22em] uppercase">
            Admin access
          </p>
          <p className="text-muted mt-3 text-sm">
            تسجيل الدخول للمشرفين فقط — لا يوجد تسجيل عام.
          </p>
        </div>
        <LoginForm />
        <p className="text-muted mt-6 text-center text-[11px]">
          © {new Date().getFullYear()} {settingValue(settings, "brand_name", "en")} · محمي
          بجلسات آمنة على السيرفر
        </p>
      </div>
    </div>
  );
}
