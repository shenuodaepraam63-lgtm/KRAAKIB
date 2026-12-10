"use client";

import type { CartItem } from "@/lib/cart-item";

export type LineStatus = "ok" | "price_changed" | "removed" | "unavailable" | "stock";

export interface LineChange {
  status: LineStatus;
  /** The authoritative catalogue value, when the piece still exists. */
  price?: number;
  maxQuantity?: number;
  nameAr?: string;
  nameEn?: string;
  image?: string | null;
}

export interface CartFreshness {
  /** Changes keyed by productId. Empty when everything still matches. */
  changes: Record<string, LineChange>;
  /** True when the catalogue could not be reached, so nothing is trusted. */
  unavailable: boolean;
  /** True when the check was rate limited and should be retried later. */
  throttled: boolean;
}

const NONE: CartFreshness = { changes: {}, unavailable: false, throttled: false };

/**
 * Asks the server whether the bag still matches the catalogue.
 *
 * The bag is local storage and can be weeks old, so this runs when the cart
 * page opens and again before checkout. It never mutates anything: the customer
 * decides when to apply the new prices.
 */
export async function checkCartFreshness(items: CartItem[]): Promise<CartFreshness> {
  if (items.length === 0) return NONE;

  let res: Response;
  try {
    res = await fetch("/api/cart/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          price: i.price,
          quantity: i.quantity,
        })),
      }),
      cache: "no-store",
    });
  } catch {
    return { ...NONE, unavailable: true };
  }

  if (!res.ok) return { ...NONE, unavailable: true };

  const data = (await res.json().catch(() => null)) as {
    lines?: {
      productId: string;
      status: LineStatus;
      price?: number;
      maxQuantity?: number;
      nameAr?: string;
      nameEn?: string;
      image?: string | null;
    }[];
    unavailable?: boolean;
    throttled?: boolean;
  } | null;

  if (!data?.lines) return { ...NONE, unavailable: true };

  const changes: Record<string, LineChange> = {};
  for (const line of data.lines) {
    if (line.status === "ok") continue;
    changes[line.productId] = {
      status: line.status,
      price: line.price,
      maxQuantity: line.maxQuantity,
      nameAr: line.nameAr,
      nameEn: line.nameEn,
      image: line.image,
    };
  }

  return {
    changes,
    unavailable: Boolean(data.unavailable),
    throttled: Boolean(data.throttled),
  };
}

/** Returns a copy of the bag with every confirmed change applied. */
export function applyChanges(items: CartItem[], changes: Record<string, LineChange>) {
  return items
    .map((item) => {
      const change = changes[item.productId];
      if (!change) return item;
      if (change.status === "removed" || change.status === "unavailable") return null;

      const price = change.price ?? item.price;
      const quantity =
        change.status === "stock" && change.maxQuantity
          ? Math.min(item.quantity, change.maxQuantity)
          : item.quantity;

      return {
        ...item,
        price,
        quantity,
        nameAr: change.nameAr ?? item.nameAr,
        nameEn: change.nameEn ?? item.nameEn,
        image: change.image ?? item.image,
      };
    })
    .filter((item): item is CartItem => item !== null);
}
