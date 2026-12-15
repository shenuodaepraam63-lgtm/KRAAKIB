import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { Testimonial } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  let testimonials: Testimonial[] = [];
  let error: string | null = null;
  try {
    const supabase = createBackendClient();
    const res = await supabase.from("testimonials").select("*").order("sort_order");
    testimonials = (res.data ?? []) as Testimonial[];
    error = res.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="آراء العملاء"
        description="الآراء اللي بتظهر في الصفحة الرئيسية."
      />
      {error && <DataWarning what="آراء العملاء" detail={error} />}
      <TestimonialsManager testimonials={testimonials} />
    </div>
  );
}
