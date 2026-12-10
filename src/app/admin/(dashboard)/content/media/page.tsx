import { PageHeader } from "@/components/admin/page-header";
import { MediaLibrary } from "@/components/admin/media-library";
import { createAdminClient } from "@/server/integrations/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  let files: {
    name: string;
    url: string;
    size: number | null;
    updated: string | null;
  }[] = [];
  let error: string | null = null;

  try {
    const supabase = createAdminClient();
    const { data, error: listError } = await supabase.storage
      .from("product-images")
      .list("", { limit: 100, sortBy: { column: "updated_at", order: "desc" } });

    if (listError) throw listError;

    // walk the top-level folders
    const folders = (data ?? [])
      .filter((item) => !item.id)
      .map((item) => item.name)
      .slice(0, 20);
    const nested = await Promise.all(
      folders.map(async (folder) => {
        const { data: items } = await supabase.storage
          .from("product-images")
          .list(folder, { limit: 200, sortBy: { column: "updated_at", order: "desc" } });
        return (items ?? []).map((file) => ({
          name: `${folder}/${file.name}`,
          size: (file.metadata?.size as number) ?? null,
          updated: file.updated_at ?? null,
          url: supabase.storage
            .from("product-images")
            .getPublicUrl(`${folder}/${file.name}`).data.publicUrl,
        }));
      })
    );

    files = nested.flat();
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div>
      <PageHeader
        title="مكتبة الصور"
        description="كل الصور المرفوعة على Supabase Storage — انسخ الرابط واستخدمه في أي مكان."
      />
      {error && (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          تعذّر تحميل الملفات: {error}
        </p>
      )}
      <MediaLibrary initialFiles={files} />
    </div>
  );
}
