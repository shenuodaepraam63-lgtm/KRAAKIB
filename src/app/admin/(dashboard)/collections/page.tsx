import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { Category } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  let categories: Category[] = [];
  let error: string | null = null;
  try {
    const supabase = createBackendClient();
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
      {error && <DataWarning what="الكولكشنات" detail={error} />}
      <CategoriesManager categories={categories} />
    </div>
  );
}
