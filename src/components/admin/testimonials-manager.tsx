"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2, Pencil, Plus, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { describeApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Testimonial } from "@/types/db";

type Form = Omit<Testimonial, "id"> & { id?: string };

const EMPTY: Form = {
  name_ar: "",
  name_en: "",
  message_ar: "",
  message_en: "",
  rating: 5,
  is_active: true,
  sort_order: 1,
};

async function failMessage(res: Response, fallback = "فشل الحفظ") {
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: unknown;
  };
  return describeApiError(data.error, data.details) || fallback;
}

export function TestimonialsManager({ testimonials }: { testimonials: Testimonial[] }) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    try {
      const { id, ...payload } = form;
      const res = await fetch(
        id ? `/api/admin/testimonials/${id}` : "/api/admin/testimonials",
        {
          method: id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success("تم الحفظ");
      setForm(null);
      router.refresh();
    } catch {
      toast.error("فشل الحفظ");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(t: Testimonial) {
    try {
      const res = await fetch(`/api/admin/testimonials/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...t, is_active: !t.is_active }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      router.refresh();
    } catch {
      toast.error("فشل التحديث");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("تأكيد الحذف؟")) return;
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success("تم الحذف");
      router.refresh();
    } catch {
      toast.error("فشل الحذف");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          onClick={() => setForm({ ...EMPTY, sort_order: testimonials.length + 1 })}
        >
          <Plus className="size-4" /> رأي جديد
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {testimonials.map((t) => (
          <div key={t.id} className="border-line rounded-xl border bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-ink truncate text-[13px] font-semibold">{t.name_ar}</p>
                <p className="text-teddy text-[10px]">{"★".repeat(t.rating)}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="iconSm" variant="ghost" onClick={() => toggle(t)}>
                  {t.is_active ? (
                    <Eye className="size-3.5" />
                  ) : (
                    <EyeOff className="size-3.5" />
                  )}
                </Button>
                <Button size="iconSm" variant="ghost" onClick={() => setForm({ ...t })}>
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  size="iconSm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => remove(t.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
            <p className="text-muted mt-2 line-clamp-3 text-[12px] leading-relaxed">
              {t.message_ar}
            </p>
          </div>
        ))}
        {testimonials.length === 0 && (
          <p className="border-line text-muted col-span-full rounded-xl border border-dashed py-12 text-center text-[12px]">
            لا توجد آراء بعد.
          </p>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-teal-950/40 p-4 backdrop-blur-sm">
          <div className="border-line shadow-lift my-6 w-full max-w-lg rounded-xl border bg-white">
            <div className="border-line flex items-center justify-between border-b p-4">
              <h2 className="text-ink text-lg font-semibold">
                {form.id ? "تعديل الرأي" : "رأي جديد"}
              </h2>
              <Button size="iconSm" variant="ghost" onClick={() => setForm(null)}>
                ✕
              </Button>
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>الاسم (عربي)</Label>
                <Input
                  value={form.name_ar}
                  onChange={(e) => set("name_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Name (English)</Label>
                <Input
                  dir="ltr"
                  value={form.name_en ?? ""}
                  onChange={(e) => set("name_en", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>الرأي (عربي)</Label>
                <Textarea
                  value={form.message_ar}
                  onChange={(e) => set("message_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Review (English)</Label>
                <Textarea
                  dir="ltr"
                  value={form.message_en ?? ""}
                  onChange={(e) => set("message_en", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>التقييم</Label>
                <select
                  value={form.rating}
                  onChange={(e) => set("rating", Number(e.target.value))}
                  className="border-line h-11 w-full rounded-xl border bg-white px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ★
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) => set("sort_order", Number(e.target.value))}
                />
              </div>
            </div>
            <div className="border-line flex justify-end gap-2 border-t p-4">
              <Button variant="outline" onClick={() => setForm(null)}>
                إلغاء
              </Button>
              <Button
                onClick={save}
                disabled={saving || !form.name_ar || !form.message_ar}
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                حفظ
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
