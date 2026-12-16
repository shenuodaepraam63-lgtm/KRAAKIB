"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCartStore } from "./cart";
import { useCartReady } from "./cart-hydration";
import { cartLineKey } from "@/lib/cart-item";
import { applyChanges, checkCartFreshness, type LineChange } from "@/lib/cart-sync";

/**
 * Keeps the local-storage bag honest against the live catalogue: runs the
 * freshness check on mount and exposes the changes plus the apply action.
 * Shared by the cart page and the checkout page so the price/stock guard
 * travels with the customer all the way to the order button.
 */
export function useCartFreshness() {
  const ready = useCartReady();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const [changes, setChanges] = useState<Record<string, LineChange>>({});
  const [checking, setChecking] = useState(false);
  const [catalogDown, setCatalogDown] = useState(false);
  const [applying, setApplying] = useState(false);

  const shapeKey = items.map((i) => i.productId).join(",");

  // The bag may be weeks old: check it as soon as the page opens, without
  // changing anything yet. Re-check when the shape of the bag changes, not on
  // every keystroke.
  useEffect(() => {
    if (!ready || items.length === 0) return;
    let cancelled = false;
    setChecking(true);
    checkCartFreshness(items)
      .then((result) => {
        if (cancelled) return;
        setChanges(result.changes);
        setCatalogDown(result.unavailable);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, items.length, shapeKey]);

  const changeList = Object.values(changes);
  const hasChanges = changeList.length > 0;
  const needsUpdate = changeList.some(
    (c) => c.status === "price_changed" || c.status === "stock"
  );

  function applyUpdate(resetQuantities: boolean, isAr: boolean) {
    setApplying(true);
    const next = applyChanges(items, changes);
    const removed = items.filter(
      (i) => !next.some((n) => cartLineKey(n) === cartLineKey(i))
    );
    // Replace the whole bag so removed lines disappear and prices update.
    useCartStore.setState({ items: next });
    removed.forEach((line) => removeItem(cartLineKey(line)));
    setChanges({});
    setApplying(false);
    if (resetQuantities) {
      toast.success(isAr ? "اتحدّثت الأسعار" : "Prices updated");
    }
  }

  function describeChange(change: LineChange, isAr: boolean) {
    const name = change.nameAr || change.nameEn || "";
    switch (change.status) {
      case "price_changed":
        return isAr
          ? `${name}: السعر بقى ${change.price} ج.م بدل اللي كان في سلتك.`
          : `${name}: the price is now EGP ${change.price}.`;
      case "stock":
        return isAr
          ? `${name}: المتاح ${change.maxQuantity} بس — هنقلّل الكمية.`
          : `${name}: only ${change.maxQuantity} left — quantity will be reduced.`;
      case "removed":
        return isAr
          ? `${name || "قطعة"}: بقت مش موجودة في المتجر.`
          : `${name || "An item"}: no longer in the shop.`;
      default:
        return isAr ? `${name}: مش متوفرة دلوقتي.` : `${name}: unavailable right now.`;
    }
  }

  return {
    ready,
    items,
    changes,
    changeList,
    hasChanges,
    needsUpdate,
    checking,
    catalogDown,
    applying,
    applyUpdate,
    describeChange,
  };
}
