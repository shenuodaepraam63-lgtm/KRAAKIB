import { ApiError, handleRoute, jsonOk, requireAdminApi } from "@/server/api-helpers";
import { callStorageBackend } from "@/server/integrations/backend";
import { ALLOWED_IMAGE_TYPES, IMAGE_BUCKET, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Magic-byte signatures — the client-supplied MIME type is not trusted. */
function looksLikeImage(bytes: Uint8Array): boolean {
  const b = bytes;
  if (b.length < 12) return false;
  // JPEG
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true;
  // PNG
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return true;
  // WEBP: "RIFF"…"WEBP"
  if (
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50
  )
    return true;
  // AVIF / HEIF: "ftyp" at offset 4 with avif/avis brand
  const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
  if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70)
    return brand === "avif" || brand === "avis";
  return false;
}

/**
 * Validates that the extension matches the declared type AND the real bytes,
 * so a renamed .svg/.html can never land in the public bucket.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const session = await requireAdminApi();

      const limited = rateLimit(clientKey(request, "upload"), 30, 60_000);
      if (!limited.ok) {
        throw new ApiError("RATE_LIMITED", 429, {
          retryAfter: limited.retryAfterSeconds,
        });
      }

      const form = await request.formData();
      const file = form.get("file");
      const folder = String(form.get("folder") ?? "products").replace(/[^a-z-]/g, "");

      if (!(file instanceof File)) throw new ApiError("FILE_REQUIRED", 400);
      if (file.size === 0) throw new ApiError("EMPTY_FILE", 400);
      if (file.size > MAX_UPLOAD_BYTES) throw new ApiError("FILE_TOO_LARGE", 413);
      if (!ALLOWED_IMAGE_TYPES.includes(file.type))
        throw new ApiError("INVALID_FILE_TYPE", 415);

      const ext = EXTENSIONS[file.type];
      if (!ext) throw new ApiError("INVALID_FILE_TYPE", 415);

      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (!looksLikeImage(bytes)) throw new ApiError("INVALID_FILE_CONTENT", 415);

      const safeFolder = ["products", "categories", "banners", "misc"].includes(folder)
        ? folder
        : "misc";
      const path = `${safeFolder}/${session.userId.slice(0, 8)}-${Date.now()}.${ext}`;

      const response = await callStorageBackend("upload", {
        method: "POST",
        body: JSON.stringify({
          bucket: IMAGE_BUCKET,
          path,
          contentType: file.type,
          base64: Buffer.from(bytes).toString("base64"),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new ApiError("UPLOAD_FAILED", 502, payload?.error);
      return jsonOk({ url: payload.url, path }, { status: 201 });
    },
    { route: "/api/admin/upload", request }
  );
}
