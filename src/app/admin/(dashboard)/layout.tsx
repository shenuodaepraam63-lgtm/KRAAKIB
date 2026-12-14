import type { ReactNode } from "react";
import { requireAdmin } from "@/server/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { getSettings, settingValue } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAdmin();
  const settings = await getSettings();
  const whatsapp = settingValue(settings, "whatsapp_number", "en").replace(/\D/g, "");
  return (
    <AdminShell session={session} whatsappNumber={whatsapp}>
      {children}
    </AdminShell>
  );
}
