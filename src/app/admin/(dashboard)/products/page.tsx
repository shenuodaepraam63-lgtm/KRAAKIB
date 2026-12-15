import { PageHeader } from "@/components/admin/page-header";
import { DataWarning } from "@/components/admin/data-warning";
import { ProductsManager } from "@/components/admin/products-manager";
import { createBackendClient } from "@/server/integrations/backend-client";
import type { Category, Product } from "@/types/db";

export const dynamic = "force-dynamic";

async function loadData() {
  try {
    const supabase = createBackendClient();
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
      {error && <DataWarning what="المنتجات" detail={error} />}
      <ProductsManager products={products} categories={categories} />
    </div>
  );
}
