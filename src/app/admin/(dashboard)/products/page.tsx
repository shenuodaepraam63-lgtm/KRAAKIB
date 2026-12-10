import { PageHeader } from "@/components/admin/page-header";
import { ProductsManager } from "@/components/admin/products-manager";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import type { Category, Product } from "@/types/db";

export const dynamic = "force-dynamic";

async function loadData() {
  try {
    const supabase = createAdminClient();
    const [products, categories] = await Promise.all([
      supabase
        .from("products")
        .select("*, product_images(*), categories(name_ar, name_en)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("sort_order"),
    ]);
    return {
      products: (products.data ?? []) as unknown as Product[],
      categories: (categories.data ?? []) as Category[],
      error: products.error?.message ?? null,
    };
  } catch (error) {
    return { products: [], categories: [], error: (error as Error).message };
  }
}

export default async function AdminProductsPage() {
  const { products, categories, error } = await loadData();

  return (
    <div>
      <PageHeader
        title="المنتجات"
        description="إضافة وتعديل المنتجات، الصور، الأسعار، والتوفر."
      />
      {error && (
        <p className="mb-4 rounded-none border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر الاتصال بقاعدة البيانات من هذه البيئة: {error}. الإدارة بتشتغل بشكل كامل
          على Vercel أو أي بيئة عندها وصول لـ Supabase.
        </p>
      )}
      <ProductsManager products={products} categories={categories} />
    </div>
  );
}
