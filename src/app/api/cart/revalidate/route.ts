import { NextResponse } from "next/server";
import { z } from "zod";
import { handleRoute, parseBody } from "@/server/api-helpers";
import { createBackendClient } from "@/server/integrations/backend-client";
import { canUseLiveData } from "@/server/services/fallback";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        slug: z.string().min(1).max(140),
        price: z.number().int().min(0).max(1_000_000),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .max(40),
});

export interface CartLineStatus {
  productId: string;
  slug: string;
  status: "ok" | "price_changed" | "removed" | "unavailable" | "stock";
  nameAr?: string;
  nameEn?: string;
  price?: number;
  oldPrice?: number;
  image?: string | null;
  maxQuantity?: number;
}

/**
 * Lightweight freshness check for the bag.
 *
 * The bag lives in localStorage and can be weeks old, so the prices a customer
 * sees may no longer exist. This reports what changed *before* they reach
 * checkout — nothing is written, nothing is ordered.
 */
export async function POST(request: Request) {
  return handleRoute(
    async () => {
      const limited = rateLimit(clientKey(request, "cart-check"), 40, 60_000);
      if (!limited.ok) return NextResponse.json({ lines: [], throttled: true });

      const { items } = await parseBody(request, schema);
      if (!items.length) return NextResponse.json({ lines: [] });
      if (!canUseLiveData()) return NextResponse.json({ lines: [], unavailable: true });

      const supabase = createBackendClient();
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, slug, name_ar, name_en, price, availability, is_active, stock_quantity, product_images(url, sort_order)"
        )
        .in("id", [...new Set(items.map((i) => i.productId))]);

      if (error) return NextResponse.json({ lines: [], unavailable: true });

      type Row = {
        id: string;
        slug: string;
        name_ar: string;
        name_en: string;
        price: number;
        availability: string;
        is_active: boolean;
        stock_quantity: number | null;
        product_images: { url: string; sort_order: number }[] | null;
      };
      const byId = new Map((data as unknown as Row[]).map((p) => [p.id, p]));

      const lines: CartLineStatus[] = items.map((line) => {
        const product = byId.get(line.productId);
        if (!product || product.is_active === false) {
          return { productId: line.productId, slug: line.slug, status: "removed" };
        }
        const image =
          [...(product.product_images ?? [])].sort(
            (a, b) => a.sort_order - b.sort_order
          )[0]?.url ?? null;
        const base = {
          productId: product.id,
          slug: product.slug,
          nameAr: product.name_ar,
          nameEn: product.name_en,
          image,
          price: product.price,
          oldPrice: line.price,
        };
        if (
          product.availability === "out_of_stock" ||
          product.availability === "temporarily_unavailable"
        ) {
          return { ...base, status: "unavailable" as const };
        }
        if (line.price !== product.price)
          return { ...base, status: "price_changed" as const };
        if (product.availability === "available") {
          const stock = product.stock_quantity ?? 0;
          if (stock <= 0) return { ...base, status: "unavailable" as const };
          if (line.quantity > stock)
            return { ...base, status: "stock" as const, maxQuantity: stock };
        }
        return { ...base, status: "ok" as const };
      });

      return NextResponse.json({ lines }, { headers: { "Cache-Control": "no-store" } });
    },
    { route: "/api/cart/revalidate", request }
  );
}
