import { CartItem } from "./types";
import { formatPrice } from "./utils";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201552992003";

export function buildWhatsAppOrderUrl(items: CartItem[], total: number) {
  const lines = [
    "🛍️ *طلب جديد من KRAAKIB STORE*",
    "",
    "*المنتجات:*",
  ];

  items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.product.nameAr} × ${item.quantity} = ${formatPrice(
        item.product.price * item.quantity
      )}`
    );
  });

  lines.push("");
  lines.push(`*الإجمالي: ${formatPrice(total)}*`);
  lines.push("");
  lines.push("من فضلك أكد الطلب وأرسل العنوان 🙏");

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
