// @ts-nocheck
// Dedicated server-side checkout. Price, stock and order persistence are all
// authoritative here; browser-provided totals are never trusted.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};
const out = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers });
async function orderQuota(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const salt = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${salt}:${ip}`)
  );
  const hash = [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
  const { data, error } = await db.rpc("consume_api_rate_limit", {
    p_bucket_key: `checkout:${hash}`,
    p_limit: 3,
    p_window_seconds: 600,
  });
  if (error) throw new Error("rate_limit_store_unavailable");
  return (Array.isArray(data) ? data[0] : data) as {
    allowed: boolean;
    retry_after_seconds: number;
  };
}
function validInput(x: any) {
  return (
    !!x &&
    ["ar", "en"].includes(x.locale) &&
    Array.isArray(x.items) &&
    x.items.length > 0 &&
    x.items.length <= 40 &&
    (!x.note || (typeof x.note === "string" && x.note.length <= 600)) &&
    x.items.every(
      (i: any) =>
        i &&
        typeof i.productId === "string" &&
        i.productId.length <= 64 &&
        typeof i.slug === "string" &&
        i.slug.length <= 140 &&
        Number.isInteger(i.quantity) &&
        i.quantity >= 1 &&
        i.quantity <= 20 &&
        Number.isInteger(i.price) &&
        i.price >= 0 &&
        i.price <= 1_000_000
    )
  );
}
async function checkout(input: any, req: Request) {
  if (!validInput(input)) return out({ error: "INVALID_INPUT" }, 400);
  const ids = [...new Set(input.items.map((i: any) => i.productId))];
  const { data: products, error } = await db
    .from("products")
    .select(
      "id,slug,name_ar,name_en,price,availability,is_active,stock_quantity,product_images(url,sort_order)"
    )
    .in("id", ids);
  if (error) throw error;
  const byId = new Map((products ?? []).map((p: any) => [p.id, p]));
  const changed: any[] = [];
  const items: any[] = [];
  const adjusted: string[] = [];
  for (const line of input.items) {
    const p: any = byId.get(line.productId);
    if (!p || !p.is_active) {
      adjusted.push(line.slug);
      changed.push({
        slug: line.slug,
        nameAr: line.name ?? line.slug,
        nameEn: line.nameEn ?? line.slug,
        reason: "removed",
      });
      continue;
    }
    if (["out_of_stock", "temporarily_unavailable"].includes(p.availability)) {
      adjusted.push(p.slug);
      changed.push({
        slug: p.slug,
        nameAr: p.name_ar,
        nameEn: p.name_en,
        reason: "unavailable",
      });
      continue;
    }
    if (line.price !== p.price) {
      changed.push({
        slug: p.slug,
        nameAr: p.name_ar,
        nameEn: p.name_en,
        reason: "price_changed",
        oldPrice: line.price,
        newPrice: p.price,
      });
      continue;
    }
    let quantity = line.quantity;
    if (p.availability === "available") {
      const stock = p.stock_quantity ?? 0;
      if (stock <= 0) {
        adjusted.push(p.slug);
        changed.push({
          slug: p.slug,
          nameAr: p.name_ar,
          nameEn: p.name_en,
          reason: "unavailable",
        });
        continue;
      }
      if (quantity > stock) {
        changed.push({
          slug: p.slug,
          nameAr: p.name_ar,
          nameEn: p.name_en,
          reason: "stock",
          requested: quantity,
          available: stock,
        });
        quantity = stock;
      }
    }
    const images = [...(p.product_images ?? [])].sort(
      (a: any, b: any) => a.sort_order - b.sort_order
    );
    items.push({
      productId: p.id,
      slug: p.slug,
      nameAr: p.name_ar,
      nameEn: p.name_en,
      price: p.price,
      image: images[0]?.url ?? null,
      color: line.color ?? null,
      size: line.size ?? null,
      quantity,
    });
  }
  if (changed.some((c) => ["price_changed", "stock"].includes(c.reason)))
    return out(
      {
        error: changed.some((c) => c.reason === "price_changed")
          ? "PRICE_CHANGED"
          : "STOCK",
        changed,
      },
      409
    );
  if (!items.length) return out({ error: "CART_UNAVAILABLE", changed }, 409);
  const { data: settings, error: settingsError } = await db
    .from("site_settings")
    .select("key,value_ar,value_en")
    .in("key", ["whatsapp_number", "shipping_fee", "free_shipping_threshold"]);
  if (settingsError) throw settingsError;
  const map = new Map((settings ?? []).map((s: any) => [s.key, s]));
  const num = (key: string) =>
    Number(map.get(key)?.value_en || map.get(key)?.value_ar || 0) || 0;
  const phoneRow: any = map.get("whatsapp_number");
  const phone =
    input.locale === "ar" ? phoneRow?.value_ar : phoneRow?.value_en || phoneRow?.value_ar;
  const subtotal = items.reduce((n: number, i: any) => n + i.price * i.quantity, 0);
  const shippingFee =
    num("free_shipping_threshold") > 0 && subtotal >= num("free_shipping_threshold")
      ? 0
      : num("shipping_fee");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = crypto.getRandomValues(new Uint8Array(4));
  const reference = `KR-${[...random].map((b) => alphabet[b % alphabet.length]).join("")}`;
  const ar = input.locale === "ar";
  const lines = [
    ar ? "🧸 *طلب جديد من كراكيب*" : "🧸 *New Karakeeb order*",
    ar ? `رقم الطلب: *${reference}*` : `Order ref: *${reference}*`,
    ar
      ? "مرحباً رحيل! عايزة أأكد الطلب ده 👇"
      : "Hi Raheel! I'd like to confirm this order 👇",
    "",
  ];
  items.forEach((i: any, index: number) => {
    lines.push(
      `${index + 1}. ${ar ? i.nameAr : i.nameEn}`,
      `   ${ar ? "الكود" : "ID"}: ${i.productId.slice(0, 8)}`
    );
    if (i.color) lines.push(`   ${ar ? "اللون" : "Color"}: ${i.color}`);
    if (i.size) lines.push(`   ${ar ? "المقاس" : "Size"}: ${i.size}`);
    lines.push(
      `   ${ar ? "الكمية" : "Qty"}: ${i.quantity} × ${i.price} ${ar ? "ج.م" : "EGP"} = ${i.quantity * i.price} ${ar ? "ج.م" : "EGP"}`,
      ""
    );
  });
  lines.push(
    `${ar ? "المجموع الفرعي" : "Subtotal"}: ${subtotal} ${ar ? "ج.م" : "EGP"}`,
    `${ar ? "الشحن (تقديري)" : "Shipping (estimated)"}: ${shippingFee} ${ar ? "ج.م" : "EGP"}`,
    `*${ar ? "الإجمالي التقديري" : "Estimated total"}: ${subtotal + shippingFee} ${ar ? "ج.م" : "EGP"}*`,
    "",
    ar ? "الدفع: عند الاستلام 💵" : "Payment: Cash on delivery 💵"
  );
  if (input.note?.trim())
    lines.push("", `${ar ? "ملاحظات" : "Notes"}: ${input.note.trim()}`);
  lines.push(
    "",
    ar ? "اللغة المختارة: العربية" : "Selected language: English",
    ar
      ? "من فضلك أرسلي العنوان بالتفصيل وأكدّي التوفّر والسعر النهائي للشحن 🙏"
      : "Please share the full address and confirm availability plus final shipping fees 🙏"
  );
  const message = lines.join("\n");
  const url = `https://wa.me/${String(phone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ipHash = ip
    ? [
        ...new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(`${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}:${ip}`)
          )
        ),
      ]
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 32)
    : null;
  const { data: orderId, error: saveError } = await db.rpc("create_store_order", {
    p_reference: reference,
    p_locale: input.locale,
    p_subtotal: subtotal,
    p_shipping_fee: shippingFee,
    p_total: subtotal + shippingFee,
    p_item_count: items.reduce((n: number, i: any) => n + i.quantity, 0),
    p_note: input.note?.slice(0, 600) ?? null,
    p_message: message,
    p_whatsapp_url: url.slice(0, 2000),
    p_ip_hash: ipHash,
    p_user_agent: req.headers.get("user-agent"),
    p_items: items.map((i: any) => ({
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
  });
  if (saveError || !orderId) throw saveError ?? new Error("order_not_saved");
  return out({ reference, orderId, url, message, subtotal, shippingFee, adjusted });
}
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return out({ error: "METHOD_NOT_ALLOWED" }, 405);
  try {
    if (!new URL(req.url).pathname.endsWith("/checkout"))
      return out({ error: "NOT_FOUND" }, 404);
    const quota = await orderQuota(req);
    if (!quota.allowed)
      return out(
        { error: "RATE_LIMITED", retryAfterSeconds: quota.retry_after_seconds },
        429
      );
    return await checkout(await req.json().catch(() => null), req);
  } catch (e) {
    console.error("[kraakib-api]", (e as Error)?.message ?? e);
    return out({ error: "SERVER_ERROR" }, 500);
  }
});
