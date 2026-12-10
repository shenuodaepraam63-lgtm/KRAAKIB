"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Trash2, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { describeApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUploader } from "./image-uploader";
import { AVAILABILITY_LABELS, PRODUCT_TYPE_LABELS } from "@/lib/constants";
import { formatPrice, slugify } from "@/lib/utils";
import type { Category, Product } from "@/types/db";

type FormState = {
  id?: string;
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: string;
  compare_at_price: string;
  category_id: string;
  availability: string;
  product_type: string;
  stock_quantity: string;
  production_days: string;
  customization_notes_ar: string;
  customization_notes_en: string;
  colors: string;
  sizes: string;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  sort_order: string;
  images: string[];
};

const EMPTY: FormState = {
  slug: "",
  name_ar: "",
  name_en: "",
  description_ar: "",
  description_en: "",
  price: "",
  compare_at_price: "",
  category_id: "",
  availability: "available",
  product_type: "ready_made",
  stock_quantity: "0",
  production_days: "",
  customization_notes_ar: "",
  customization_notes_en: "",
  colors: "",
  sizes: "",
  is_featured: false,
  is_new_arrival: false,
  is_best_seller: false,
  is_active: true,
  sort_order: "0",
  images: [],
};

function toForm(p: Product): FormState {
  return {
    id: p.id,
    slug: p.slug,
    name_ar: p.name_ar,
    name_en: p.name_en,
    description_ar: p.description_ar ?? "",
    description_en: p.description_en ?? "",
    price: String(p.price),
    compare_at_price: p.compare_at_price ? String(p.compare_at_price) : "",
    category_id: p.category_id ?? "",
    availability: p.availability,
    product_type: p.product_type,
    stock_quantity: String(p.stock_quantity),
    production_days: p.production_days ? String(p.production_days) : "",
    customization_notes_ar: p.customization_notes_ar ?? "",
    customization_notes_en: p.customization_notes_en ?? "",
    colors: p.colors?.join(", ") ?? "",
    sizes: p.sizes?.join(", ") ?? "",
    is_featured: p.is_featured,
    is_new_arrival: p.is_new_arrival,
    is_best_seller: p.is_best_seller,
    is_active: p.is_active,
    sort_order: String(p.sort_order),
    images: (p.product_images ?? []).map((i) => i.url),
  };
}

export function ProductsManager({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("");

  const filtered = products.filter((p) =>
    `${p.name_ar} ${p.name_en} ${p.slug}`.toLowerCase().includes(filter.toLowerCase())
  );

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    const payload = {
      // Normalise here: a typed "Kraakib" must become "kraakib" rather than
      // bouncing off the server validator with an opaque VALIDATION_ERROR.
      slug: slugify(form.slug || form.name_en || form.name_ar),
      name_ar: form.name_ar,
      name_en: form.name_en,
      description_ar: form.description_ar || null,
      description_en: form.description_en || null,
      price: Number(form.price || 0),
      compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      category_id: form.category_id || null,
      availability: form.availability,
      product_type: form.product_type,
      stock_quantity: Number(form.stock_quantity || 0),
      production_days: form.production_days ? Number(form.production_days) : null,
      customization_notes_ar: form.customization_notes_ar || null,
      customization_notes_en: form.customization_notes_en || null,
      colors: form.colors
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      sizes: form.sizes
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
      is_new_arrival: form.is_new_arrival,
      is_best_seller: form.is_best_seller,
      is_active: form.is_active,
      sort_order: Number(form.sort_order || 0),
      images: form.images,
    };

    try {
      const res = await fetch(
        form.id ? `/api/admin/products/${form.id}` : "/api/admin/products",
        {
          method: form.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          details?: unknown;
        };
        throw new Error(describeApiError(data.error, data.details));
      }
      toast.success(form.id ? "تم تحديث المنتج" : "تم إضافة المنتج");
      setForm(null);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`متأكد من حذف «${name}»؟`)) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("تم الحذف");
      router.refresh();
    } catch {
      toast.error("فشل الحذف (غالباً مشكلة اتصال بقاعدة البيانات)");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="بحث في المنتجات…"
          className="max-w-xs"
        />
        <Button onClick={() => setForm({ ...EMPTY })} className="ms-auto">
          <Plus className="size-4" /> منتج جديد
        </Button>
      </div>

      <div className="border-line overflow-x-auto rounded-none border bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-cream/60 text-muted text-[11px] tracking-wider uppercase">
            <tr>
              <th className="p-3 text-start">المنتج</th>
              <th className="p-3 text-start">السعر</th>
              <th className="p-3 text-start">القسم</th>
              <th className="p-3 text-start">التوفر</th>
              <th className="p-3 text-start">الحالة</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-line/70 border-t">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-cream relative size-10 shrink-0 overflow-hidden rounded-lg">
                      {p.product_images?.[0] && (
                        <Image
                          src={p.product_images[0].url}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-ink truncate font-semibold">{p.name_ar}</p>
                      <p className="text-muted truncate text-[11px]">{p.name_en}</p>
                    </div>
                    {p.is_featured && (
                      <Star className="fill-teddy text-teddy size-3.5 shrink-0" />
                    )}
                  </div>
                </td>
                <td className="text-ink p-3 font-semibold">
                  {formatPrice(p.price, "ar")}
                </td>
                <td className="text-muted p-3 text-xs">
                  {(p as Product & { categories?: { name_ar: string } }).categories
                    ?.name_ar ?? "—"}
                </td>
                <td className="p-3">
                  <Badge variant={p.availability === "available" ? "success" : "muted"}>
                    {AVAILABILITY_LABELS[p.availability].ar}
                  </Badge>
                </td>
                <td className="p-3">
                  <Badge variant={p.is_active ? "turquoise" : "outline"}>
                    {p.is_active ? "منشور" : "مسودة"}
                  </Badge>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="iconSm"
                      variant="ghost"
                      onClick={() => setForm(toForm(p))}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="iconSm"
                      variant="ghost"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => remove(p.id, p.name_ar)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-muted p-8 text-center text-sm">
                  لا توجد منتجات مطابقة.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-teal-950/40 p-4 backdrop-blur-sm">
          <div className="border-line shadow-lift my-6 w-full max-w-3xl rounded-none border bg-white">
            <div className="border-line flex items-center justify-between border-b p-4">
              <h2 className="text-ink text-lg font-semibold">
                {form.id ? "تعديل المنتج" : "منتج جديد"}
              </h2>
              <Button size="iconSm" variant="ghost" onClick={() => setForm(null)}>
                ✕
              </Button>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>صور المنتج</Label>
                <div className="mt-1.5">
                  <ImageUploader value={form.images} onChange={(v) => set("images", v)} />
                </div>
              </div>

              <Field label="الاسم بالعربية">
                <Input
                  value={form.name_ar}
                  onChange={(e) => set("name_ar", e.target.value)}
                />
              </Field>
              <Field label="Name in English">
                <Input
                  value={form.name_en}
                  onChange={(e) => set("name_en", e.target.value)}
                />
              </Field>

              <Field
                label="الرابط (slug)"
                hint={`سيُستخدم: ${slugify(form.slug || form.name_en || form.name_ar) || "—"}`}
              >
                <Input
                  value={form.slug}
                  placeholder={slugify(form.name_en || form.name_ar) || "auto-generated"}
                  dir="ltr"
                  onChange={(e) => set("slug", e.target.value)}
                />
              </Field>
              <Field label="القسم">
                <Select
                  value={form.category_id || "none"}
                  onValueChange={(v) => set("category_id", v === "none" ? "" : v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر القسم" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">بدون قسم</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="الوصف بالعربية">
                <Textarea
                  value={form.description_ar}
                  onChange={(e) => set("description_ar", e.target.value)}
                />
              </Field>
              <Field label="Description in English">
                <Textarea
                  value={form.description_en}
                  onChange={(e) => set("description_en", e.target.value)}
                />
              </Field>

              <Field label="السعر (ج.م)">
                <Input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
              </Field>
              <Field label="السعر قبل الخصم (اختياري)">
                <Input
                  type="number"
                  min={0}
                  value={form.compare_at_price}
                  onChange={(e) => set("compare_at_price", e.target.value)}
                />
              </Field>

              <Field label="حالة التوفر">
                <Select
                  value={form.availability}
                  onValueChange={(v) => set("availability", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(AVAILABILITY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="نوع المنتج">
                <Select
                  value={form.product_type}
                  onValueChange={(v) => set("product_type", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRODUCT_TYPE_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="الكمية بالمخزن">
                <Input
                  type="number"
                  min={0}
                  value={form.stock_quantity}
                  onChange={(e) => set("stock_quantity", e.target.value)}
                />
              </Field>
              <Field label="مدة التصنيع (أيام)">
                <Input
                  type="number"
                  min={0}
                  value={form.production_days}
                  onChange={(e) => set("production_days", e.target.value)}
                />
              </Field>

              <Field label="الألوان (مفصولة بفاصلة)">
                <Input
                  value={form.colors}
                  placeholder="Pink, Cream, Teal"
                  onChange={(e) => set("colors", e.target.value)}
                />
              </Field>
              <Field label="المقاسات (مفصولة بفاصلة)">
                <Input
                  value={form.sizes}
                  placeholder="S, M, L"
                  onChange={(e) => set("sizes", e.target.value)}
                />
              </Field>

              <Field label="ملاحظات التخصيص (عربي)">
                <Textarea
                  value={form.customization_notes_ar}
                  onChange={(e) => set("customization_notes_ar", e.target.value)}
                />
              </Field>
              <Field label="Customization notes (English)">
                <Textarea
                  value={form.customization_notes_en}
                  onChange={(e) => set("customization_notes_en", e.target.value)}
                />
              </Field>

              <div className="bg-paper grid gap-3 rounded-none p-3 sm:col-span-2 sm:grid-cols-2">
                {(
                  [
                    ["is_featured", "منتج مميز (الرئيسية)"],
                    ["is_new_arrival", "وصل حديثاً"],
                    ["is_best_seller", "الأكثر مبيعاً"],
                    ["is_active", "منشور على الموقع"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="text-ink flex items-center justify-between gap-2 text-xs font-semibold"
                  >
                    {label}
                    <Switch
                      checked={form[key]}
                      onCheckedChange={(checked) => set(key, checked)}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="border-line flex justify-end gap-2 border-t p-4">
              <Button variant="outline" onClick={() => setForm(null)}>
                إلغاء
              </Button>
              <Button onClick={save} disabled={saving || !form.name_ar || !form.price}>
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

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {hint && (
        <p className="text-muted font-mono text-[10px]" dir="ltr">
          {hint}
        </p>
      )}
      {children}
    </div>
  );
}
