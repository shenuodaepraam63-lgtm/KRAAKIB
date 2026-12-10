import type { CartItem } from "@/lib/cart-item";
import type { Locale } from "@/types/db";

export interface OrderMessageInput {
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  locale: Locale;
  siteUrl: string;
  note?: string;
  /** Short order reference, so the conversation can be matched to the record. */
  reference?: string;
}

export function buildOrderMessage({
  items,
  subtotal,
  shippingFee,
  locale,
  note,
  reference,
}: OrderMessageInput): string {
  const isAr = locale === "ar";
  const total = subtotal + shippingFee;
  const lines: string[] = [];

  lines.push(isAr ? "🧸 *طلب جديد من كراكيب*" : "🧸 *New Karakeeb order*");
  if (reference) {
    lines.push(isAr ? `رقم الطلب: *${reference}*` : `Order ref: *${reference}*`);
  }
  lines.push(
    isAr
      ? "مرحباً رحيل! عايزة أأكد الطلب ده 👇"
      : "Hi Raheel! I'd like to confirm this order 👇"
  );
  lines.push("");

  items.forEach((item, index) => {
    const name = isAr ? item.nameAr : item.nameEn;
    const options = [
      item.color && `${isAr ? "اللون" : "Color"}: ${item.color}`,
      item.size && `${isAr ? "المقاس" : "Size"}: ${item.size}`,
    ]
      .filter(Boolean)
      .join(" | ");
    lines.push(`${index + 1}. ${name}`);
    lines.push(`   ${isAr ? "الكود" : "ID"}: ${item.productId.slice(0, 8)}`);
    if (options) lines.push(`   ${options}`);
    lines.push(
      `   ${isAr ? "الكمية" : "Qty"}: ${item.quantity} × ${item.price} ${
        isAr ? "ج.م" : "EGP"
      } = ${item.quantity * item.price} ${isAr ? "ج.م" : "EGP"}`
    );
    lines.push("");
  });

  lines.push(
    `${isAr ? "المجموع الفرعي" : "Subtotal"}: ${subtotal} ${isAr ? "ج.م" : "EGP"}`
  );
  lines.push(
    `${isAr ? "الشحن (تقديري)" : "Shipping (estimated)"}: ${shippingFee} ${
      isAr ? "ج.م" : "EGP"
    }`
  );
  lines.push(
    `*${isAr ? "الإجمالي التقديري" : "Estimated total"}: ${total} ${isAr ? "ج.م" : "EGP"}*`
  );
  lines.push("");
  lines.push(isAr ? "الدفع: عند الاستلام 💵" : "Payment: Cash on delivery 💵");
  if (note?.trim()) {
    lines.push("");
    lines.push(`${isAr ? "ملاحظات" : "Notes"}: ${note.trim()}`);
  }
  lines.push("");
  lines.push(isAr ? "اللغة المختارة: العربية" : "Selected language: English");
  lines.push(
    isAr
      ? "من فضلك أرسلي العنوان بالتفصيل وأكدّي التوفّر والسعر النهائي للشحن 🙏"
      : "Please share the full address and confirm availability plus final shipping fees 🙏"
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(number: string, message: string) {
  const clean = number.replace(/[^\d]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
