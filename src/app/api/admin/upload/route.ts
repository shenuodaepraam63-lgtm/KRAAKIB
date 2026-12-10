import { ApiError, handleRoute, jsonOk, requireAdminApi } from "@/server/api-helpers";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { ALLOWED_IMAGE_TYPES, IMAGE_BUCKET, MAX_UPLOAD_BYTES } from "@/lib/constants";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  return handleRoute(async () => {
    const session = await requireAdminApi();

    const form = await request.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") ?? "products").replace(/[^a-z-]/g, "");

    if (!(file instanceof File)) throw new ApiError("FILE_REQUIRED", 400);
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiError("FILE_TOO_LARGE", 413);
    if (!ALLOWED_IMAGE_TYPES.includes(file.type))
      throw new ApiError("INVALID_FILE_TYPE", 415);

    const ext = EXTENSIONS[file.type];
    const safeFolder = ["products", "categories", "banners", "misc"].includes(folder)
      ? folder
      : "misc";
    const path = `${safeFolder}/${session.userId.slice(0, 8)}-${Date.now()}.${ext}`;

    const supabase = createAdminClient();
    const arrayBuffer = await file.arrayBuffer();
    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, arrayBuffer, { contentType: file.type, upsert: false });
    if (error) throw new ApiError("UPLOAD_FAILED", 502, error.message);

    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
    return jsonOk({ url: data.publicUrl, path }, { status: 201 });
  });
}
