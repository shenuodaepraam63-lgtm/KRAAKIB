"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { useCartFreshness } from "@/stores/cart-freshness";

type Freshness = ReturnType<typeof useCartFreshness>;

/**
 * The "your bag changed" banner — price/stock drift found by the freshness
 * check, plus the button that applies it. Renders nothing when the bag is
 * clean (or still being checked).
 */
export function CartFreshnessBanner({
  freshness,
  isAr,
}: {
  freshness: Freshness;
  isAr: boolean;
}) {
  const {
    changeList,
    hasChanges,
    needsUpdate,
    catalogDown,
    applying,
    applyUpdate,
    describeChange,
  } = freshness;

  return (
    <>
      {hasChanges && (
        <div
          role="status"
          className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {isAr
                  ? "في حاجات في سلتك اتغيّرت من آخر مرة"
                  : "Some pieces in your bag changed"}
              </p>
              <ul className="mt-2 space-y-1 text-[12px] leading-relaxed">
                {changeList.map((change, index) => (
                  <li key={index}>{describeChange(change, isAr)}</li>
                ))}
              </ul>
              {needsUpdate ? (
                <p className="mt-2 text-[12px] font-medium">
                  {isAr
                    ? "لازم تضغطي تحديث قبل الإرسال — مش هنبعت طلب بسعر قديم."
                    : "Press update before sending — we will not send an order at an old price."}
                </p>
              ) : (
                <p className="mt-2 text-[12px] font-medium">
                  {isAr
                    ? "القطع اللي مش متوفرة هتتشال لما تحدّثي السلة."
                    : "Unavailable pieces will be removed when you update."}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => applyUpdate(true, isAr)}
                  disabled={applying}
                >
                  <RefreshCw className="size-3.5" />
                  {isAr ? "تحديث السلة" : "Update bag"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {catalogDown && (
        <div
          role="status"
          className="border-line bg-cream/60 text-muted mb-5 rounded-2xl border p-4 text-[12px] leading-relaxed"
        >
          {isAr
            ? "مش قادرين نتأكد من الأسعار والتوفّر دلوقتي. ممكن تكمّلي، وهنأكد السعر النهائي معاكي على الموبايل."
            : "We cannot confirm prices or availability right now. You can continue; we'll confirm the final price by phone."}
        </div>
      )}
    </>
  );
}
