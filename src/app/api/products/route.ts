import { NextResponse } from "next/server";
import { z } from "zod";
import { getProducts } from "@/server/services/catalog";
import { SORT_OPTIONS } from "@/lib/constants";
import { handleRoute, jsonError } from "@/server/api-helpers";

const querySchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  sort: z.enum(SORT_OPTIONS).optional(),
  availability: z.array(z.string()).optional(),
  offset: z.coerce.number().int().min(0).max(1000).default(0),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export async function GET(request: Request) {
  return handleRoute(
    async () => {
      const url = new URL(request.url);
      const parsed = querySchema.safeParse({
        q: url.searchParams.get("q") ?? undefined,
        category: url.searchParams.get("category") ?? undefined,
        sort: url.searchParams.get("sort") ?? undefined,
        availability: url.searchParams.getAll("availability"),
        offset: url.searchParams.get("offset") ?? undefined,
        limit: url.searchParams.get("limit") ?? undefined,
      });

      // A bad filter is the visitor's to fix: say which one, in their language.
      if (!parsed.success) return jsonError("INVALID_INPUT", 400);

      const { q, category, sort, availability, offset, limit } = parsed.data;
      const { items, count } = await getProducts({
        search: q,
        categorySlug: category,
        sort,
        availability: availability?.length ? availability : undefined,
        offset,
        limit,
      });

      return NextResponse.json(
        { items, count },
        {
          headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
        }
      );
    },
    { route: "/api/products", request }
  );
}
