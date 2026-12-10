import type { Product } from "@/types/db";

export interface CartItem {
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  image: string | null;
  color: string | null;
  size: string | null;
  quantity: number;
}

export function toCartItem(
  product: Product,
  options: { color?: string | null; size?: string | null; quantity?: number } = {}
): CartItem {
  return {
    productId: product.id,
    slug: product.slug,
    nameAr: product.name_ar,
    nameEn: product.name_en,
    price: product.price,
    image: product.product_images?.[0]?.url ?? null,
    color: options.color ?? null,
    size: options.size ?? null,
    quantity: Math.max(1, options.quantity ?? 1),
  };
}

export function cartLineKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return `${item.productId}::${item.color ?? "-"}::${item.size ?? "-"}`;
}
