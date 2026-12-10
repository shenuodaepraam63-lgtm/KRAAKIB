/**
 * Every place on the site that can open WhatsApp. Shared by the client beacon
 * and the server insert, so a typo cannot silently drop a click.
 */
export const WHATSAPP_SOURCES = [
  "fab", // floating button
  "footer", // footer invite + social row
  "product", // "ask about this piece"
  "cart", // checkout hand-off
  "contact", // contact page channels
  "about", // story page
] as const;

export type WhatsappSource = (typeof WHATSAPP_SOURCES)[number];

export const WHATSAPP_SOURCE_LABELS: Record<string, string> = {
  fab: "الزرار العايم",
  footer: "الفوتر",
  product: "صفحة منتج",
  cart: "السلة / الطلب",
  contact: "اتصلي بنا",
  about: "من نحن",
  other: "مكان تاني",
  unknown: "قبل التحديث",
};
