"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "./image-uploader";
import type { Banner, Testimonial } from "@/types/db";

async function api(path: string, method: string, body?: unknown) {
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error("فشل الحفظ");
  return res.json();
}

export function ContentManager({
  banners,
  testimonials,
}: {
  banners: Banner[];
  testimonials: Testimonial[];
}) {
  const router = useRouter();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [testimonial, setTestimonial] = useState<Testimonial | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyBanner: Banner = {
    id: "",
    title_ar: "",
    title_en: "",
    subtitle_ar: "",
    subtitle_en: "",
    image_url: "",
    link_url: "",
    is_active: true,
    sort_order: banners.length + 1,
  };
  const emptyTestimonial: Testimonial = {
    id: "",
    name_ar: "",
    name_en: "",
    message_ar: "",
    message_en: "",
    rating: 5,
    is_active: true,
    sort_order: testimonials.length + 1,
  };

  async function saveBanner() {
    if (!banner) return;
    setSaving(true);
    try {
      const payload = { ...banner } as Record<string, unknown>;
      delete payload.id;
      await api(
        banner.id ? `banners/${banner.id}` : "banners",
        banner.id ? "PATCH" : "POST",
        payload
      );
      toast.success("تم حفظ البانر");
      setBanner(null);
      router.refresh();
    } catch {
      toast.error("فشل الحفظ");
    } finally {
      setSaving(false);
    }
  }

  async function saveTestimonial() {
    if (!testimonial) return;
    setSaving(true);
    try {
      const payload = { ...testimonial } as Record<string, unknown>;
      delete payload.id;
      await api(
        testimonial.id ? `testimonials/${testimonial.id}` : "testimonials",
        testimonial.id ? "PATCH" : "POST",
        payload
      );
      toast.success("تم حفظ الرأي");
      setTestimonial(null);
      router.refresh();
    } catch {
      toast.error("فشل الحفظ");
    } finally {
      setSaving(false);
    }
  }

  async function remove(resource: string, id: string) {
    if (!window.confirm("تأكيد الحذف؟")) return;
    try {
      await api(`${resource}/${id}`, "DELETE");
      toast.success("تم الحذف");
      router.refresh();
    } catch {
      toast.error("فشل الحذف");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {/* banners */}
      <section className="rounded-card border border-line bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg text-teal-900">بانرات الرئيسية</h2>
          <Button size="sm" onClick={() => setBanner({ ...emptyBanner })}>
            <Plus className="size-3.5" /> بانر
          </Button>
        </div>
        <div className="space-y-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-line/70 p-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-teal-900">{b.title_ar}</p>
                <p className="truncate text-[11px] text-muted">{b.title_en}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="iconSm" variant="ghost" onClick={() => setBanner(b)}>
                  ✎
                </Button>
                <Button
                  size="iconSm"
                  variant="ghost"
                  className="text-red-600"
                  onClick={() => remove("banners", b.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
          {banners.length === 0 && (
            <p className="py-4 text-center text-xs text-muted">لا توجد بانرات.</p>
          )}
        </div>

        {banner && (
          <div className="mt-4 space-y-3 rounded-xl bg-page p-3">
            <div>
              <Label>الصورة</Label>
              <div className="mt-1.5">
                <ImageUploader
                  folder="banners"
                  multiple={false}
                  value={banner.image_url ? [banner.image_url] : []}
                  onChange={(urls) => setBanner({ ...banner, image_url: urls[0] ?? "" })}
                />
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                placeholder="العنوان بالعربية"
                value={banner.title_ar ?? ""}
                onChange={(e) => setBanner({ ...banner, title_ar: e.target.value })}
              />
              <Input
                placeholder="Title in English"
                value={banner.title_en ?? ""}
                onChange={(e) => setBanner({ ...banner, title_en: e.target.value })}
              />
              <Input
                placeholder="العنوان الفرعي"
                value={banner.subtitle_ar ?? ""}
                onChange={(e) => setBanner({ ...banner, subtitle_ar: e.target.value })}
              />
              <Input
                placeholder="Subtitle in English"
                value={banner.subtitle_en ?? ""}
                onChange={(e) => setBanner({ ...banner, subtitle_en: e.target.value })}
              />
              <Input
                placeholder="رابط عند الضغط (اختياري)"
                dir="ltr"
                value={banner.link_url ?? ""}
                onChange={(e) => setBanner({ ...banner, link_url: e.target.value })}
              />
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-teal-900">
                مفعّل
                <Switch
                  checked={banner.is_active}
                  onCheckedChange={(v) => setBanner({ ...banner, is_active: v })}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setBanner(null)}>
                إلغاء
              </Button>
              <Button size="sm" onClick={saveBanner} disabled={saving}>
                {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                حفظ
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* testimonials */}
      <section className="rounded-card border border-line bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg text-teal-900">آراء العملاء</h2>
          <Button size="sm" onClick={() => setTestimonial({ ...emptyTestimonial })}>
            <Plus className="size-3.5" /> رأي
          </Button>
        </div>
        <div className="space-y-2">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-line/70 p-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-teal-900">{t.name_ar}</p>
                <p className="line-clamp-2 text-[11px] text-muted">{t.message_ar}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="iconSm" variant="ghost" onClick={() => setTestimonial(t)}>
                  ✎
                </Button>
                <Button
                  size="iconSm"
                  variant="ghost"
                  className="text-red-600"
                  onClick={() => remove("testimonials", t.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
          {testimonials.length === 0 && (
            <p className="py-4 text-center text-xs text-muted">لا توجد آراء.</p>
          )}
        </div>

        {testimonial && (
          <div className="mt-4 space-y-2 rounded-xl bg-page p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                placeholder="الاسم"
                value={testimonial.name_ar}
                onChange={(e) => setTestimonial({ ...testimonial, name_ar: e.target.value })}
              />
              <Input
                placeholder="Name in English"
                value={testimonial.name_en ?? ""}
                onChange={(e) => setTestimonial({ ...testimonial, name_en: e.target.value })}
              />
            </div>
            <Textarea
              placeholder="الرأي بالعربية"
              value={testimonial.message_ar}
              onChange={(e) => setTestimonial({ ...testimonial, message_ar: e.target.value })}
            />
            <Textarea
              placeholder="Review in English"
              value={testimonial.message_en ?? ""}
              onChange={(e) => setTestimonial({ ...testimonial, message_en: e.target.value })}
            />
            <div className="flex items-center justify-between gap-3">
              <Select2
                value={String(testimonial.rating)}
                onChange={(v) => setTestimonial({ ...testimonial, rating: Number(v) })}
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-teal-900">
                مفعّل
                <Switch
                  checked={testimonial.is_active}
                  onCheckedChange={(v) => setTestimonial({ ...testimonial, is_active: v })}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setTestimonial(null)}>
                إلغاء
              </Button>
              <Button size="sm" onClick={saveTestimonial} disabled={saving}>
                {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                حفظ
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Select2({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-teal-900"
    >
      {[5, 4, 3, 2, 1].map((n) => (
        <option key={n} value={n}>
          {n} ★
        </option>
      ))}
    </select>
  );
}
