// @ts-nocheck
// Server-only storage gateway. Only the private product-images bucket is exposed.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
const allowedBucket = "product-images";
const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};
const reply = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers });
Deno.serve(async (req: Request) => {
  try {
    const url = new URL(req.url);
    const path = url.pathname;
    if (req.method === "POST" && path.endsWith("/upload")) {
      const input = await req.json();
      if (
        input.bucket !== allowedBucket ||
        typeof input.path !== "string" ||
        input.path.length > 500 ||
        !/^((products|categories|banners|misc)\/)[a-zA-Z0-9._-]+$/.test(input.path) ||
        typeof input.base64 !== "string" ||
        input.base64.length > 7_100_000 ||
        typeof input.contentType !== "string" ||
        !/^image\/(jpeg|png|webp|avif)$/.test(input.contentType)
      )
        return reply({ error: "INVALID_INPUT" }, 400);
      const bytes = Uint8Array.from(atob(input.base64), (c) => c.charCodeAt(0));
      if (bytes.length > 5 * 1024 * 1024) return reply({ error: "FILE_TOO_LARGE" }, 413);
      const { error } = await db.storage
        .from(allowedBucket)
        .upload(input.path, bytes, {
          contentType: input.contentType,
          upsert: false,
          cacheControl: "31536000",
        });
      if (error) return reply({ error: { message: "UPLOAD_FAILED" } }, 502);
      const { data } = db.storage.from(allowedBucket).getPublicUrl(input.path);
      return reply({ path: input.path, url: data.publicUrl }, 201);
    }
    if (req.method === "POST" && path.endsWith("/list")) {
      const input = await req.json();
      if (
        input.bucket !== allowedBucket ||
        typeof input.folder !== "string" ||
        input.folder.length > 120
      )
        return reply({ error: "INVALID_INPUT" }, 400);
      const limit = Math.min(200, Math.max(1, Number(input.limit) || 100));
      const { data, error } = await db.storage
        .from(allowedBucket)
        .list(input.folder, { limit, sortBy: { column: "updated_at", order: "desc" } });
      if (error) return reply({ error: { message: "LIST_FAILED" } }, 502);
      const files = (data ?? []).map((item: any) => ({
        name: item.name,
        id: item.id ?? null,
        size: item.metadata?.size ?? null,
        updated: item.updated_at ?? null,
        url: item.id
          ? db.storage
              .from(allowedBucket)
              .getPublicUrl(`${input.folder ? `${input.folder}/` : ""}${item.name}`).data
              .publicUrl
          : null,
      }));
      return reply({ files });
    }
    if (req.method === "POST" && path.endsWith("/delete")) {
      const input = await req.json();
      if (
        input.bucket !== allowedBucket ||
        !Array.isArray(input.paths) ||
        input.paths.length < 1 ||
        input.paths.length > 100 ||
        input.paths.some(
          (p: any) =>
            typeof p !== "string" ||
            p.length > 500 ||
            !/^((products|categories|banners|misc)\/)[a-zA-Z0-9._-]+$/.test(p)
        )
      )
        return reply({ error: "INVALID_INPUT" }, 400);
      const { error } = await db.storage.from(allowedBucket).remove(input.paths);
      return error
        ? reply({ error: { message: "DELETE_FAILED" } }, 502)
        : reply({ deleted: input.paths.length });
    }
    return reply({ error: "NOT_FOUND" }, 404);
  } catch (e) {
    console.error("[kraakib-storage]", (e as Error)?.message ?? e);
    return reply({ error: "INVALID_REQUEST" }, 400);
  }
});
