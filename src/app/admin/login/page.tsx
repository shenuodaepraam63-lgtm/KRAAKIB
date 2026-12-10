import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth";
import { LoginForm } from "@/components/admin/login-form";
import { Mascot } from "@/components/storefront/mascot";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -end-24 -top-24 size-80 rounded-full bg-turquoise/25 blur-3xl" />
      <div className="pointer-events-none absolute -start-24 bottom-0 size-72 rounded-full bg-pink/25 blur-3xl" />

      <div className="relative w-full max-w-md rounded-[2rem] border border-line bg-white p-8 shadow-lift">
        <div className="flex flex-col items-center text-center">
          <Mascot size={96} floating />
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.16em] text-teal-900">
            KRAAKIB
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-teddy">
            Admin access
          </p>
          <p className="mt-3 text-sm text-muted">
            تسجيل الدخول للمشرفين فقط — لا يوجد تسجيل عام.
          </p>
        </div>
        <LoginForm />
        <p className="mt-6 text-center text-[11px] text-muted">
          © {new Date().getFullYear()} KRAAKIB · محمي بجلسات آمنة على السيرفر
        </p>
      </div>
    </div>
  );
}
