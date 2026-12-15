import { NextResponse } from "next/server";
import { requireDiagnostics } from "@/server/diagnostics";
import { createBackendClient } from "@/server/integrations/backend-client";

export const dynamic = "force-dynamic";

/**
 * Verifies every image referenced by the database actually resolves.
 *
 * This is what catches "the card is beige because the file is missing": Next's
 * optimizer returns 500 when the source cannot be read, and the browser then
 * shows an empty box. Only same-origin /images/* paths are probed, so this
 * cannot be used as an open proxy.
 */
export async function GET(request: Request) {
  if (!(await requireDiagnostics())) {
    return NextResponse.json(
      { error: "NOT_FOUND" },
      { status: 404, headers: { "cache-control": "no-store" } }
    );
  }

  const origin = new URL(request.url).origin;

  const paths = new Set<string>();
  try {
    const supabase = createBackendClient();

    const [{ data: productImages }, { data: categories }, { data: banners }] =
      await Promise.all([
        supabase.from("product_images").select("url"),
        supabase.from("categories").select("image_url"),
        supabase.from("banners").select("image_url"),
      ]);

    for (const row of productImages ?? []) if (row.url) paths.add(row.url);
    for (const row of categories ?? []) if (row.image_url) paths.add(row.image_url);
    for (const row of banners ?? []) if (row.image_url) paths.add(row.image_url);
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500, headers: { "cache-control": "no-store" } }
    );
  }

  const results = await Promise.all(
    [...paths].map(async (path) => {
      if (!path.startsWith("/images/")) return { path, skipped: true };
      try {
        const res = await fetch(`${origin}${path}`, {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
        const bytes = (await res.arrayBuffer()).byteLength;
        return {
          path,
          status: res.status,
          type: res.headers.get("content-type"),
          bytes,
          ok: res.ok && bytes > 0,
        };
      } catch (e) {
        return { path, ok: false, error: (e as Error).message };
      }
    })
  );

  // Also probe the optimizer, since /images/x.jpg can be fine while
  // /_next/image?url=/images/x.jpg is what the <img> actually requests.
  const optimised = await Promise.all(
    [...paths]
      .filter((p) => p.startsWith("/images/"))
      .slice(0, 6)
      .map(async (path) => {
        const url = `${origin}/_next/image?url=${encodeURIComponent(path)}&w=384&q=75`;
        try {
          const res = await fetch(url, {
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
          });
          const body = await res.text().catch(() => "");
          return {
            path,
            status: res.status,
            type: res.headers.get("content-type"),
            hint: res.ok ? undefined : body.slice(0, 200),
          };
        } catch (e) {
          return { path, status: 0, error: (e as Error).message };
        }
      })
  );

  const broken = results.filter((r) => !("skipped" in r) && !r.ok);

  return NextResponse.json(
    {
      checked: results.length,
      broken_count: broken.length,
      broken,
      optimiser_broken: optimised.filter((o) => o.status !== 200),
      optimiser_sample: optimised,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
