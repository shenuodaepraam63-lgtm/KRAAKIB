import { PageHeader } from "@/components/admin/page-header";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import type { Category } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  let categories: Category[] = [];
  let error: string | null = null;
  try {
    const supabase = createAdminClient();
    const res = await supabase.from("categories").select("*").order("sort_order");
    categories = (res.data ?? []) as Category[];
    error = res.error?.message ?? null;
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="الكولكشنات"
        description="الأقسام اللي بتظهر في المتجر والرئيسية، بصورها وترتيبها."
      />
      {error && (
        <p className="mb-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر الاتصال بقاعدة البيانات من هذه البيئة: {error}
        </p>
      )}
      <CategoriesManager categories={categories} />
    </div>
  );
}
