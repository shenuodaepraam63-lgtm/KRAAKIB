"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Save,
  Trash2,
  Pencil,
  Plus,
  Eye,
  EyeOff,
  Check,
  X,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { readApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { AdminTestimonial } from "@/types/db";

type Form = Omit<AdminTestimonial, "id" | "phone" | "status"> & { id?: string };

type Status = AdminTestimonial["status"];

const STATUS_META: Record<Status, { label: string; className: string }> = {
  pending: { label: "قيد المراجعة", className: "bg-amber-100 text-amber-700" },
  published: { label: "منشور", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "مرفوض", className: "bg-red-100 text-red-600" },
};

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
  const message = await readApiError(res);
  return message || fallback;
}

export function TestimonialsManager({
  testimonials,
}: {
  testimonials: AdminTestimonial[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  async function moderate(id: string, status: Status) {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success(status === "published" ? "تم نشر الرأي" : "تم رفض الرأي");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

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
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(t: AdminTestimonial) {
    try {
      const res = await fetch(`/api/admin/testimonials/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...t, is_active: !t.is_active }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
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
    } catch (error) {
      toast.error((error as Error).message);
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
          <div
            key={t.id}
            className={cn(
              "border-line rounded-xl border bg-white p-4",
              t.status === "pending" && "border-amber-300 bg-amber-50/40"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-ink truncate text-[13px] font-semibold">
                    {t.name_ar}
                  </p>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[9.5px] font-semibold",
                      STATUS_META[t.status].className
                    )}
                  >
                    {STATUS_META[t.status].label}
                  </span>
                </div>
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
            {t.phone && (
              <a
                href={`tel:${t.phone}`}
                dir="ltr"
                className="text-muted hover:text-ink mt-2 flex items-center gap-1.5 text-[11.5px] transition"
              >
                <Phone className="size-3" />
                {t.phone}
              </a>
            )}
            {(t.status === "pending" || t.status === "rejected") && (
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  className="h-8 flex-1"
                  onClick={() => moderate(t.id, "published")}
                >
                  <Check className="size-3.5" /> نشر
                </Button>
                {t.status === "pending" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 flex-1 text-red-600"
                    onClick={() => moderate(t.id, "rejected")}
                  >
                    <X className="size-3.5" /> رفض
                  </Button>
                )}
              </div>
            )}
            {t.status === "published" && (
              <div className="mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-red-600"
                  onClick={() => moderate(t.id, "rejected")}
                >
                  <X className="size-3.5" /> إزالة من النشر
                </Button>
              </div>
            )}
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
