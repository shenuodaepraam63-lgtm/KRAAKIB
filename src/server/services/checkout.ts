import "server-only";
import { createAdminClient } from "@/server/integrations/supabase/admin";
import { createHash } from "node:crypto";
import { canUseLiveData, withTimeout } from "@/server/services/fallback";
import { getSettings, settingNumber, settingValue } from "@/server/services/settings";
import { buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { governorateByCode, normalizeEgyptianMobile } from "@/lib/egypt-regions";
import { getGovernorateShipping } from "@/server/services/governorates";
import type { CheckoutInput } from "@/server/validators/checkout";
import type { CartItem } from "@/lib/cart-item";
import { isFixable } from "@/lib/messages";

/**
 * A line the customer put in the bag that no longer matches the catalogue.
 * Prices are never trusted from the browser, and never from a local mirror.
 */
export interface ChangedLine {
  slug: string;
  nameAr: string;
  nameEn: string;
  reason: "price_changed" | "unavailable" | "removed" | "stock";
  oldPrice?: number;
  newPrice?: number;
  requested?: number;
  available?: number;
}

export type CheckoutResult =
  | {
      ok: true;
      reference: string;
      orderId: string;
      url: string;
      message: string;
      subtotal: number;
      shippingFee: number;
      adjusted: string[];
    }
  | {
      ok: false;
      code:
        | "EMPTY"
        | "UNAVAILABLE"
        | "NOT_FOUND"
        | "PRICE_CHANGED"
        | "STOCK"
        | "INVALID_PHONE"
        | "INVALID_GOVERNORATE"
        | "INVALID_DELIVERY";
      changed: ChangedLine[];
      /** Bumped so a corrected retry is not served from the client cache. */
      recomputed?: boolean;
    };

interface PricedProduct {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  price: number;
  availability: string;
  is_active: boolean;
  stock_quantity: number | null;
  product_images: { url: string; sort_order: number }[] | null;
}

async function loadProducts(ids: string[]): Promise<PricedProduct[] | null> {
  const unique = [...new Set(ids)];
  if (!canUseLiveData()) return null;
  try {
    const supabase = createAdminClient();
    const { data, error } = await withTimeout(
      supabase
        .from("products")
        .select(
          "id, slug, name_ar, name_en, price, availability, is_active, stock_quantity, product_images(url, sort_order)"
        )
        .in("id", unique),
      4000
    );
    if (error) return null;
    return (data ?? []) as unknown as PricedProduct[];
  } catch {
    return null;
  }
}

/** Short, unambiguous order reference the customer can quote on WhatsApp. */
function newReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `KR-${out}`;
}

/** Salted hash, so we can spot abuse without storing anyone's IP. */
function hashIp(request?: Request) {
  if (!request) return null;
  const raw =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "";
  if (!raw) return null;
  const salt = process.env.ADMIN_SESSION_SECRET ?? "karakeeb";
  return createHash("sha256").update(`${salt}:${raw}`).digest("hex").slice(0, 32);
}

/**
 * Revalidates every cart line against the database, then persists the order
 * *before* WhatsApp opens.
 *
 * Two rules that matter:
 *   1. Price changes are a hard stop. The customer confirms the new total;
 *      an order is never sent with a stale price.
 *   2. Nothing is read from a local product mirror — if the catalogue cannot
 *      be reached, we refuse rather than guess.
 */
export async function prepareCheckout(
  input: CheckoutInput,
  request?: Request
): Promise<CheckoutResult> {
  if (input.items.length === 0) return { ok: false, code: "EMPTY", changed: [] };

  const products = await loadProducts(input.items.map((i) => i.productId));
  if (!products) return { ok: false, code: "UNAVAILABLE", changed: [] };

  const byId = new Map(products.map((p) => [p.id, p]));
  const changed: ChangedLine[] = [];
  const unavailableSlugs: string[] = [];
  const items: CartItem[] = [];

  for (const line of input.items) {
    const product = byId.get(line.productId);

    if (!product || product.is_active === false) {
      unavailableSlugs.push(line.slug);
      changed.push({
        slug: line.slug,
        nameAr: line.name ?? line.slug,
        nameEn: line.nameEn ?? line.slug,
        reason: "removed",
      });
      continue;
    }

    if (
      product.availability === "out_of_stock" ||
      product.availability === "temporarily_unavailable"
    ) {
      unavailableSlugs.push(line.slug);
      changed.push({
        slug: product.slug,
        nameAr: product.name_ar,
        nameEn: product.name_en,
        reason: "unavailable",
      });
      continue;
    }

    // The price the browser showed must match the database, exactly.
    if (typeof line.price === "number" && line.price !== product.price) {
      changed.push({
        slug: product.slug,
        nameAr: product.name_ar,
        nameEn: product.name_en,
        reason: "price_changed",
        oldPrice: line.price,
        newPrice: product.price,
      });
      continue;
    }

    // Ready-made pieces cannot exceed what is physically on the shelf.
    let quantity = line.quantity;
    if (product.availability === "available") {
      const stock = product.stock_quantity ?? 0;
      if (stock <= 0) {
        unavailableSlugs.push(product.slug);
        changed.push({
          slug: product.slug,
          nameAr: product.name_ar,
          nameEn: product.name_en,
          reason: "unavailable",
        });
        continue;
      }
      if (quantity > stock) {
        changed.push({
          slug: product.slug,
          nameAr: product.name_ar,
          nameEn: product.name_en,
          reason: "stock",
          requested: quantity,
          available: stock,
        });
        quantity = stock;
      }
    }

    const images = [...(product.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );

    items.push({
      productId: product.id,
      slug: product.slug,
      nameAr: product.name_ar,
      nameEn: product.name_en,
      price: product.price,
      image: images[0]?.url ?? null,
      color: line.color ?? null,
      size: line.size ?? null,
      quantity,
    });
  }

  // A price change or a stock change needs the customer's confirmation, so
  // nothing is created and nothing is opened until they press update.
  const needsConfirmation = changed.some(
    (c) => c.reason === "price_changed" || c.reason === "stock"
  );
  if (needsConfirmation) {
    return {
      ok: false,
      code: changed.some((c) => c.reason === "price_changed") ? "PRICE_CHANGED" : "STOCK",
      changed,
    };
  }

  if (items.length === 0) {
    return { ok: false, code: "UNAVAILABLE", changed };
  }

  const settings = await getSettings();
  const locale = input.locale;
  const whatsapp = settingValue(settings, "whatsapp_number", locale) || "";
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Delivery data: phones must be real Egyptian mobiles, the address must
  // say something, and the governorate must exist so the shipping fee is the
  // owner's rate — never a guess.
  const phone = normalizeEgyptianMobile(input.phone);
  if (!phone) return { ok: false, code: "INVALID_PHONE", changed: [] };
  const phone2Raw = (input.phone2 ?? "").trim();
  const phone2 = phone2Raw ? normalizeEgyptianMobile(phone2Raw) : "";
  if (phone2Raw && !phone2) return { ok: false, code: "INVALID_PHONE", changed: [] };
  const addressDetails = input.addressDetails.trim();
  if (addressDetails.length < 8)
    return { ok: false, code: "INVALID_DELIVERY", changed: [] };

  const shippingFee = settingNumber(settings, "shipping_fee");
  const freeThreshold = settingNumber(settings, "free_shipping_threshold");
  const governorate = await getGovernorateShipping(input.governorate, shippingFee);
  if (!governorate) return { ok: false, code: "INVALID_GOVERNORATE", changed: [] };
  const finalShipping =
    freeThreshold > 0 && subtotal >= freeThreshold ? 0 : governorate.fee;

  // Persist the Arabic names the admin reads, whichever language the
  // customer shopped in.
  const staticGov = governorateByCode(input.governorate);
  const center =
    staticGov?.centers.find((c) => c.nameAr === input.center || c.nameEn === input.center)
      ?.nameAr ?? input.center.trim();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const reference = newReference();

  const message = buildOrderMessage({
    items,
    subtotal,
    shippingFee: finalShipping,
    locale,
    siteUrl,
    note: input.note,
    reference,
    delivery: {
      governorate: governorate.nameAr,
      center,
      address: addressDetails,
      phone,
      phone2: phone2 || undefined,
    },
  });
  const url = buildWhatsAppUrl(whatsapp, message);

  // Persist first. If this fails the customer still gets a valid link, but we
  // must not silently lose the order — so the caller is told.
  let orderId = "";
  try {
    const supabase = createAdminClient();
    const res = await withTimeout(
      supabase
        .rpc("create_store_order", {
          p_reference: reference,
          p_locale: locale,
          p_subtotal: subtotal,
          p_shipping_fee: finalShipping,
          p_total: subtotal + finalShipping,
          p_item_count: items.reduce((sum, i) => sum + i.quantity, 0),
          p_note: input.note?.slice(0, 600) ?? null,
          p_message: message,
          p_whatsapp_url: url.slice(0, 2000),
          p_ip_hash: hashIp(request),
          p_user_agent: request?.headers.get("user-agent") ?? null,
          p_phone: phone,
          p_phone2: phone2 || null,
          p_governorate: governorate.nameAr,
          p_center: center,
          p_address_details: addressDetails,
          p_items: items.map((i) => ({
            product_id: i.productId,
            slug: i.slug,
            name_ar: i.nameAr,
            name_en: i.nameEn,
            price: i.price,
            quantity: i.quantity,
            color: i.color,
            size: i.size,
            image_url: i.image,
          })),
        })
        .then((r) => r),
      6000
    );

    const payload = res as unknown as {
      data: string | null;
      error: { message: string } | null;
    };
    if (payload.error || !payload.data)
      throw new Error(payload.error?.message ?? "no id");
    orderId = payload.data;
  } catch (error) {
    console.error("[checkout] order not persisted:", (error as Error).message);
    return { ok: false, code: "UNAVAILABLE", changed: [] };
  }

  return {
    ok: true,
    reference,
    orderId,
    url,
    message,
    subtotal,
    shippingFee: finalShipping,
    adjusted: unavailableSlugs,
  };
}

export { isFixable };
