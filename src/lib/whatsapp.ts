import type { CartItem } from "@/lib/cart-item";
import type { Locale } from "@/types/db";

export interface DeliveryInfo {
  /** Arabic display name — the admin reads the record in Arabic. */
  governorate: string;
  center: string;
  address: string;
  phone: string;
  phone2?: string;
}

export interface OrderMessageInput {
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  locale: Locale;
  siteUrl: string;
  note?: string;
  /** Short order reference, so the conversation can be matched to the record. */
  reference?: string;
  delivery: DeliveryInfo;
}

export function buildOrderMessage({
  items,
  subtotal,
  shippingFee,
  locale,
  note,
  reference,
  delivery,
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
    `${isAr ? "الشحن (حسب المحافظة)" : "Shipping (by governorate)"}: ${shippingFee} ${
      isAr ? "ج.م" : "EGP"
    }`
  );
  lines.push(`*${isAr ? "الإجمالي" : "Total"}: ${total} ${isAr ? "ج.م" : "EGP"}*`);
  lines.push("");
  lines.push(isAr ? "الدفع: عند الاستلام 💵" : "Payment: Cash on delivery 💵");
  lines.push("");
  lines.push(isAr ? "*بيانات التوصيل*" : "*Delivery details*");
  lines.push(`${isAr ? "المحافظة" : "Governorate"}: ${delivery.governorate}`);
  lines.push(`${isAr ? "المركز / الحي" : "Area"}: ${delivery.center}`);
  lines.push(`${isAr ? "العنوان" : "Address"}: ${delivery.address}`);
  lines.push(`${isAr ? "موبايل" : "Mobile"}: ${delivery.phone}`);
  if (delivery.phone2) {
    lines.push(`${isAr ? "موبايل تاني" : "Second mobile"}: ${delivery.phone2}`);
  }
  if (note?.trim()) {
    lines.push("");
    lines.push(`${isAr ? "ملاحظات" : "Notes"}: ${note.trim()}`);
  }
  lines.push("");
  lines.push(isAr ? "اللغة المختارة: العربية" : "Selected language: English");
  lines.push(
    isAr
      ? "أكدي الطلب والعنوان، ولو في أي تفصيلة ناقصة في العنوان قوليها 🙏"
      : "Please confirm the order and address — and flag anything missing 🙏"
  );

  return lines.join("\n");
}

export function buildWhatsAppUrl(number: string, message: string) {
  const clean = number.replace(/[^\d]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
