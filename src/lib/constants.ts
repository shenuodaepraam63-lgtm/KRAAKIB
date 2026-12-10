export const BRAND = {
  name: "Karakeeb",
  nameAr: "كراكيب",
  tagline: {
    ar: "منتجات يدوية بحب",
    en: "Handmade with love",
  },
  owner: { ar: "رحيل", en: "Raheel" },
} as const;

export const AVAILABILITY_LABELS = {
  available: { ar: "متوفر", en: "Available" },
  out_of_stock: { ar: "غير متوفر", en: "Out of stock" },
  made_to_order: { ar: "حسب الطلب", en: "Made to order" },
  temporarily_unavailable: { ar: "غير متاح مؤقتاً", en: "Temporarily unavailable" },
} as const;

/**
 * What the customer should actually read.
 *
 * "متوفر" is only true when the piece can be bought right now: an `available`
 * piece with nothing on the shelf is sold out, and the page must not say
 * "available" above a disabled buy button.
 */
export function availabilityOf(product: {
  availability: keyof typeof AVAILABILITY_LABELS;
  stock_quantity?: number | null;
}): { key: keyof typeof AVAILABILITY_LABELS; ar: string; en: string } {
  const key =
    product.availability === "available" && (product.stock_quantity ?? 0) <= 0
      ? ("out_of_stock" as const)
      : product.availability;
  return { key, ...AVAILABILITY_LABELS[key] };
}

export const PRODUCT_TYPE_LABELS = {
  ready_made: { ar: "جاهز", en: "Ready-made" },
  made_to_order: { ar: "يُصنع حسب الطلب", en: "Made to order" },
  customizable: { ar: "قابل للتخصيص", en: "Customizable" },
} as const;

export const SORT_OPTIONS = ["newest", "price_asc", "price_desc", "featured"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const IMAGE_BUCKET = "product-images";
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
