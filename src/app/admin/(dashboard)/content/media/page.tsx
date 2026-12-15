import { PageHeader } from "@/components/admin/page-header";
import { MediaLibrary } from "@/components/admin/media-library";
import { callStorageBackend } from "@/server/integrations/backend";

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
    const rootResponse = await callStorageBackend("list", {
      method: "POST",
      body: JSON.stringify({ bucket: "product-images", folder: "", limit: 100 }),
    });
    if (!rootResponse.ok) throw new Error("Storage backend unavailable");
    const root = await rootResponse.json();
    const folders = (root.files ?? [])
      .filter((item: { id: string | null }) => !item.id)
      .map((item: { name: string }) => item.name)
      .slice(0, 20);
    const nested = await Promise.all(
      folders.map(async (folder: string) => {
        const response = await callStorageBackend("list", {
          method: "POST",
          body: JSON.stringify({ bucket: "product-images", folder, limit: 200 }),
        });
        if (!response.ok) return [];
        const payload = await response.json();
        return (payload.files ?? [])
          .filter((file: { id: string | null }) => file.id)
          .map(
            (file: {
              name: string;
              size: number | null;
              updated: string | null;
              url: string;
            }) => ({
              name: `${folder}/${file.name}`,
              size: file.size,
              updated: file.updated,
              url: file.url,
            })
          );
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
