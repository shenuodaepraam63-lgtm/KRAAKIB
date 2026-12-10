"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { describeApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "./image-uploader";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types/db";

type Form = {
  id?: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  image_url: string;
  sort_order: string;
  is_active: boolean;
};

const EMPTY: Form = {
  slug: "",
  name_ar: "",
  name_en: "",
  description_ar: "",
  description_en: "",
  image_url: "",
  sort_order: "0",
  is_active: true,
};

async function failMessage(res: Response, fallback = "فشل الحفظ") {
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: unknown;
  };
  return describeApiError(data.error, data.details) || fallback;
}

export function CategoriesManager({ categories }: { categories: Category[] }) {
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
      const res = await fetch(
        form.id ? `/api/admin/categories/${form.id}` : "/api/admin/categories",
        {
          method: form.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: form.slug || slugify(form.name_en || form.name_ar),
            name_ar: form.name_ar,
            name_en: form.name_en,
            description_ar: form.description_ar || null,
            description_en: form.description_en || null,
            image_url: form.image_url || null,
            sort_order: Number(form.sort_order || 0),
            is_active: form.is_active,
          }),
        }
      );
      if (!res.ok) throw new Error(await failMessage(res));
      toast.success("تم الحفظ");
      setForm(null);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`حذف قسم «${name}»؟ المنتجات المرتبطة هتفضل بدون قسم.`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await failMessage(res));
      toast.success("تم الحذف");
      router.refresh();
    } catch {
      toast.error("فشل الحذف");
    }
  }

  return (
    <div className="space-y-4">
      <Button
        className="ms-auto flex"
        onClick={() => setForm({ ...EMPTY, sort_order: String(categories.length + 1) })}
      >
        <Plus className="size-4" /> قسم جديد
      </Button>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="border-line flex items-center gap-3 rounded-none border bg-white p-3"
          >
            <div className="bg-cream relative size-14 shrink-0 overflow-hidden rounded-none">
              {c.image_url && (
                <Image
                  src={c.image_url}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-ink truncate font-semibold">{c.name_ar}</p>
              <p className="text-muted truncate text-[11px]" dir="ltr">
                /{c.slug}
              </p>
              <p className="text-teddy text-[10px]">
                {c.is_active ? "مفعّل" : "غير مفعّل"} · ترتيب {c.sort_order}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <Button
                size="iconSm"
                variant="ghost"
                onClick={() =>
                  setForm({
                    id: c.id,
                    slug: c.slug,
                    name_ar: c.name_ar,
                    name_en: c.name_en,
                    description_ar: c.description_ar ?? "",
                    description_en: c.description_en ?? "",
                    image_url: c.image_url ?? "",
                    sort_order: String(c.sort_order),
                    is_active: c.is_active,
                  })
                }
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                size="iconSm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50"
                onClick={() => remove(c.id, c.name_ar)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-teal-950/40 p-4 backdrop-blur-sm">
          <div className="border-line shadow-lift my-6 w-full max-w-lg rounded-none border bg-white">
            <div className="border-line flex items-center justify-between border-b p-4">
              <h2 className="text-ink text-lg font-semibold">
                {form.id ? "تعديل القسم" : "قسم جديد"}
              </h2>
              <Button size="iconSm" variant="ghost" onClick={() => setForm(null)}>
                ✕
              </Button>
            </div>
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>صورة القسم</Label>
                <div className="mt-1.5">
                  <ImageUploader
                    folder="categories"
                    multiple={false}
                    value={form.image_url ? [form.image_url] : []}
                    onChange={(urls) => set("image_url", urls[0] ?? "")}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>الاسم بالعربية</Label>
                <Input
                  value={form.name_ar}
                  onChange={(e) => set("name_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Name in English</Label>
                <Input
                  value={form.name_en}
                  onChange={(e) => set("name_en", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>الرابط (slug)</Label>
                <Input
                  value={form.slug}
                  dir="ltr"
                  onChange={(e) => set("slug", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) => set("sort_order", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>الوصف بالعربية</Label>
                <Textarea
                  value={form.description_ar}
                  onChange={(e) => set("description_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description in English</Label>
                <Textarea
                  value={form.description_en}
                  onChange={(e) => set("description_en", e.target.value)}
                />
              </div>
              <label className="text-ink flex items-center justify-between gap-2 text-xs font-semibold sm:col-span-2">
                مفعّل على الموقع
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(v) => set("is_active", v)}
                />
              </label>
            </div>
            <div className="border-line flex justify-end gap-2 border-t p-4">
              <Button variant="outline" onClick={() => setForm(null)}>
                إلغاء
              </Button>
              <Button onClick={save} disabled={saving || !form.name_ar || !form.name_en}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                حفظ
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
