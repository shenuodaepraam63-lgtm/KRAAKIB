import "server-only";
import { createPublicClient } from "@/server/integrations/supabase/public";
import { canUseLiveData, markOffline, withTimeout } from "@/server/services/fallback";
import { fallbackProducts } from "@/lib/fallback-data";
import { getSettings, settingNumber, settingValue } from "@/server/services/settings";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { CheckoutInput } from "@/server/validators/checkout";
import type { CartItem } from "@/lib/cart-item";
import type { Product } from "@/types/db";

export type CheckoutResult =
  | {
      ok: true;
      url: string;
      message: string;
      subtotal: number;
      shippingFee: number;
      adjusted: string[];
    }
  | { ok: false; code: "EMPTY" | "UNAVAILABLE" | "NOT_FOUND"; invalid?: string[] };

async function loadProducts(ids: string[]) {
  const unique = [...new Set(ids)];
  if (!canUseLiveData()) {
    return fallbackProducts.filter((p) => unique.includes(p.id));
  }
  try {
    const supabase = createPublicClient();
    const { data, error } = await withTimeout(
      supabase
        .from("products")
        .select(
          "id, slug, name_ar, name_en, price, availability, is_active, stock_quantity, product_images(url, sort_order)"
        )
        .in("id", unique)
    );
    if (error || !data) return [];
    return data as unknown as Product[];
  } catch {
    markOffline();
    return [];
  }
}

/**
 * Revalidates every cart line against the database before generating the
 * WhatsApp order link. Prices and availability always come from the server.
 */
export async function prepareCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  if (input.items.length === 0) return { ok: false, code: "EMPTY" };

  const products = await loadProducts(input.items.map((i) => i.productId));
  const byId = new Map(products.map((p) => [p.id, p]));

  const invalid: string[] = [];
  const items: CartItem[] = [];

  for (const line of input.items) {
    const product = byId.get(line.productId);
    if (!product || product.is_active === false) {
      invalid.push(line.slug);
      continue;
    }
    if (
      product.availability === "out_of_stock" ||
      product.availability === "temporarily_unavailable"
    ) {
      invalid.push(line.slug);
      continue;
    }
    items.push({
      productId: product.id,
      slug: product.slug,
      nameAr: product.name_ar,
      nameEn: product.name_en,
      price: product.price,
      image: product.product_images?.[0]?.url ?? null,
      color: line.color ?? null,
      size: line.size ?? null,
      quantity: line.quantity,
    });
  }

  if (items.length === 0) {
    return { ok: false, code: "UNAVAILABLE", invalid };
  }

  const settings = await getSettings();
  const locale = input.locale;
  const whatsapp = settingValue(settings, "whatsapp_number", locale) || "201552992003";
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = settingNumber(settings, "shipping_fee");
  const freeThreshold = settingNumber(settings, "free_shipping_threshold");
  const finalShipping = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : shippingFee;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kraakib.com";

  const message = buildOrderMessage({
    items,
    subtotal,
    shippingFee: finalShipping,
    locale,
    siteUrl,
    note: input.note,
  });

  return {
    ok: true,
    url: buildWhatsAppUrl(whatsapp, message),
    message,
    subtotal,
    shippingFee: finalShipping,
    adjusted: invalid,
  };
}
