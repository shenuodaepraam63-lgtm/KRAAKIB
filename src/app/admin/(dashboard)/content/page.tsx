import { PageHeader } from "@/components/admin/page-header";
import { ContentManager } from "@/components/admin/content-manager";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import type { Banner, Testimonial } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  let banners: Banner[] = [];
  let testimonials: Testimonial[] = [];
  let error: string | null = null;
  try {
    const supabase = createAdminClient();
    const [b, t] = await Promise.all([
      supabase.from("banners").select("*").order("sort_order"),
      supabase.from("testimonials").select("*").order("sort_order"),
    ]);
    banners = (b.data ?? []) as Banner[];
    testimonials = (t.data ?? []) as Testimonial[];
    error = b.error?.message ?? t.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="إدارة المحتوى"
        description="بانرات الصفحة الرئيسية وآراء العملاء."
      />
      {error && (
        <p className="mb-4 rounded-none border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر الاتصال بقاعدة البيانات من هذه البيئة: {error}
        </p>
      )}
      <ContentManager banners={banners} testimonials={testimonials} />
    </div>
  );
}
