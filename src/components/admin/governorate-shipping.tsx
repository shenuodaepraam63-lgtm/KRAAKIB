"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Truck } from "lucide-react";
import { toast } from "sonner";
import { readApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GovernorateRow } from "@/server/services/governorates";

/**
 * One row per governorate, one number each — the fee the cart quotes and the
 * checkout charges. Saved in one shot; the storefront re-renders after.
 */
export function GovernorateShipping({ items }: { items: GovernorateRow[] }) {
  const router = useRouter();
  const [fees, setFees] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map((g) => [g.code, g.shipping_fee]))
  );
  const [saving, setSaving] = useState(false);

  async function save() {
    const payload = items.map((g) => ({
      code: g.code,
      fee: Number(fees[g.code] ?? 0),
    }));
    if (payload.some((p) => !Number.isInteger(p.fee) || p.fee < 0)) {
      toast.error("أسعار الشحن لازم تكون أرقام صحيحة موجبة.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/shipping", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      toast.success(`اتحفظ أسعار ${payload.length} محافظة.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "حصلت مشكلة — جرّبي تاني.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="border-line mt-8 rounded-2xl border bg-white/60 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-ink flex items-center gap-2 text-lg font-semibold">
            <Truck className="text-teddy size-5" />
            تسعير الشحن لكل محافظة
          </h2>
          <p className="text-muted mt-1 text-[12.5px] leading-relaxed">
            سعر الشحن اللي بيتحسب في السلة وبيتبعت مع كل طلب. الشحن المجاني فوق الحد
            المحدد في الإعدادات بيسيب السعر ده مؤقتاً لصفر.
          </p>
        </div>
        <Button onClick={save} disabled={saving} variant="solid">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? "بنحفظ…" : "حفظ الأسعار"}
        </Button>
      </div>

      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((gov) => (
          <label
            key={gov.code}
            className="border-line flex items-center justify-between gap-3 border-b pb-2 text-[13px]"
          >
            <span className="text-ink font-medium">{gov.name_ar}</span>
            <span className="flex items-center gap-1.5">
              <Input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                dir="ltr"
                className="h-9 w-24 px-2 text-center text-[13px]"
                value={fees[gov.code] ?? 0}
                onChange={(e) =>
                  setFees((prev) => ({
                    ...prev,
                    [gov.code]: e.target.value === "" ? 0 : Number(e.target.value),
                  }))
                }
              />
              <span className="text-muted text-[11px]">ج.م</span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
