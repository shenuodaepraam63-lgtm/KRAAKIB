"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Trash2, Loader2, Save, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { readApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "./image-uploader";
import { cn } from "@/lib/utils";
import type { Banner, BannerPlacement } from "@/types/db";

const PLACEMENTS: {
  value: BannerPlacement;
  label: string;
  hint: string;
}[] = [
  {
    value: "hero",
    label: "الهيرو",
    hint: "الصورة الكبيرة أعلى الرئيسية (بتُستخدم أول صورة)",
  },
  {
    value: "editorial",
    label: "الجاليري التحريري",
    hint: "شبكة الصور الـ3 اللي في نص الرئيسية",
  },
  {
    value: "collection",
    label: "بانرات الكولكشن",
    hint: "البانرات الكبيرة كاملة العرض أسفل الجاليري",
  },
  {
    value: "instagram",
    label: "شبكة إنستجرام",
    hint: "الصور الصغيرة في آخر الصفحة الرئيسية — من 3 لـ 6 صور، وترتيبها هنا هو ترتيب ظهورها",
  },
];

type Form = {
  id?: string;
  placement: BannerPlacement;
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  image_url: string;
  link_url: string;
  button_label_ar: string;
  button_label_en: string;
  is_active: boolean;
  sort_order: string;
};

const EMPTY: Form = {
  placement: "collection",
  title_ar: "",
  title_en: "",
  subtitle_ar: "",
  subtitle_en: "",
  image_url: "",
  link_url: "",
  button_label_ar: "",
  button_label_en: "",
  is_active: true,
  sort_order: "0",
};

function toForm(b: Banner): Form {
  return {
    id: b.id,
    placement: b.placement ?? "hero",
    title_ar: b.title_ar ?? "",
    title_en: b.title_en ?? "",
    subtitle_ar: b.subtitle_ar ?? "",
    subtitle_en: b.subtitle_en ?? "",
    image_url: b.image_url ?? "",
    link_url: b.link_url ?? "",
    button_label_ar: b.button_label_ar ?? "",
    button_label_en: b.button_label_en ?? "",
    is_active: b.is_active,
    sort_order: String(b.sort_order),
  };
}

async function failMessage(res: Response, fallback = "فشل الحفظ") {
  const message = await readApiError(res);
  return message || fallback;
}

export function BannersManager({ banners }: { banners: Banner[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<BannerPlacement>("hero");
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  const list = banners
    .filter((b) => (b.placement ?? "hero") === tab)
    .sort((a, b) => a.sort_order - b.sort_order);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    try {
      const payload = {
        placement: form.placement,
        title_ar: form.title_ar || null,
        title_en: form.title_en || null,
        subtitle_ar: form.subtitle_ar || null,
        subtitle_en: form.subtitle_en || null,
        image_url: form.image_url || null,
        link_url: form.link_url || null,
        button_label_ar: form.button_label_ar || null,
        button_label_en: form.button_label_en || null,
        is_active: form.is_active,
        sort_order: Number(form.sort_order || 0),
      };
      const res = await fetch(
        form.id ? `/api/admin/banners/${form.id}` : "/api/admin/banners",
        {
          method: form.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success(form.id ? "تم تحديث البانر" : "تم إضافة البانر");
      setForm(null);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(banner: Banner) {
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placement: banner.placement ?? "hero",
          title_ar: banner.title_ar,
          title_en: banner.title_en,
          subtitle_ar: banner.subtitle_ar,
          subtitle_en: banner.subtitle_en,
          image_url: banner.image_url,
          link_url: banner.link_url,
          button_label_ar: banner.button_label_ar,
          button_label_en: banner.button_label_en,
          is_active: !banner.is_active,
          sort_order: banner.sort_order,
        }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("تأكيد حذف البانر؟")) return;
    try {
      const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success("تم الحذف");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  const placementInfo = PLACEMENTS.find((p) => p.value === tab)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {PLACEMENTS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => setTab(p.value)}
            className={cn(
              "rounded-full px-4 py-2 text-[12px] font-semibold transition",
              tab === p.value
                ? "text-cream bg-teal-900"
                : "border-line text-ink-soft hover:bg-cream border bg-white"
            )}
          >
            {p.label}
            <span className="ms-1.5 text-[10px] opacity-60">
              {banners.filter((b) => (b.placement ?? "hero") === p.value).length}
            </span>
          </button>
        ))}
        <Button
          className="ms-auto"
          onClick={() =>
            setForm({
              ...EMPTY,
              placement: tab,
              sort_order: String(list.length + 1),
            })
          }
        >
          <Plus className="size-4" /> بانر جديد
        </Button>
      </div>

      <p className="text-muted text-[11.5px]">{placementInfo.hint}</p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((b) => (
          <div
            key={b.id}
            className="border-line flex flex-col overflow-hidden rounded-xl border bg-white"
          >
            <div className="bg-cream relative aspect-[16/9]">
              {b.image_url && (
                <Image
                  src={b.image_url}
                  alt=""
                  fill
                  sizes="360px"
                  className="object-cover"
                />
              )}
              {!b.is_active && (
                <span className="bg-ink/50 text-paper absolute inset-0 flex items-center justify-center text-[10px] font-bold tracking-widest uppercase">
                  مخفي
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-3">
              <p className="text-ink truncate text-[13px] font-semibold">
                {b.title_ar || b.title_en || "(بدون عنوان)"}
              </p>
              <p className="text-muted truncate text-[11px]">
                {b.subtitle_ar || b.subtitle_en || "—"}
              </p>
              <p className="text-muted/70 truncate text-[10px]" dir="ltr">
                {b.link_url || "—"} · #{b.sort_order}
              </p>
              <div className="mt-auto flex items-center justify-end gap-1 pt-2">
                <Button size="iconSm" variant="ghost" onClick={() => toggleActive(b)}>
                  {b.is_active ? (
                    <Eye className="size-3.5" />
                  ) : (
                    <EyeOff className="size-3.5" />
                  )}
                </Button>
                <Button size="iconSm" variant="ghost" onClick={() => setForm(toForm(b))}>
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  size="iconSm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => remove(b.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <p className="border-line text-muted col-span-full rounded-xl border border-dashed bg-white/60 py-10 text-center text-[12px]">
            لا يوجد بانرات في هذا المكان بعد.
          </p>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-teal-950/40 p-4 backdrop-blur-sm">
          <div className="border-line shadow-lift my-6 w-full max-w-2xl rounded-xl border bg-white">
            <div className="border-line flex items-center justify-between border-b p-4">
              <h2 className="text-ink text-lg font-semibold">
                {form.id ? "تعديل البانر" : "بانر جديد"}
              </h2>
              <Button size="iconSm" variant="ghost" onClick={() => setForm(null)}>
                ✕
              </Button>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>الصورة</Label>
                <p className="text-muted mb-1.5 text-[10.5px]">
                  يفضل مقاس عريض (2000×1200 أو أكبر) — الحد 5 ميجا.
                </p>
                <ImageUploader
                  folder="banners"
                  multiple={false}
                  value={form.image_url ? [form.image_url] : []}
                  onChange={(urls) => set("image_url", urls[0] ?? "")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>المكان</Label>
                <select
                  value={form.placement}
                  onChange={(e) => set("placement", e.target.value as BannerPlacement)}
                  className="border-line text-ink h-11 w-full rounded-xl border bg-white px-3 text-sm"
                >
                  {PLACEMENTS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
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
                  onChange={(e) => set("sort_order", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>العنوان (عربي)</Label>
                <Input
                  value={form.title_ar}
                  onChange={(e) => set("title_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Title (English)</Label>
                <Input
                  dir="ltr"
                  value={form.title_en}
                  onChange={(e) => set("title_en", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>الوصف (عربي)</Label>
                <Textarea
                  value={form.subtitle_ar}
                  onChange={(e) => set("subtitle_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Subtitle (English)</Label>
                <Textarea
                  dir="ltr"
                  value={form.subtitle_en}
                  onChange={(e) => set("subtitle_en", e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>نص الزر (عربي)</Label>
                <Input
                  value={form.button_label_ar}
                  placeholder="استكشفي الكولكشن"
                  onChange={(e) => set("button_label_ar", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Button label (English)</Label>
                <Input
                  dir="ltr"
                  value={form.button_label_en}
                  placeholder="Explore collection"
                  onChange={(e) => set("button_label_en", e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label>الرابط عند الضغط</Label>
                <Input
                  dir="ltr"
                  value={form.link_url}
                  placeholder="/collections/gifts"
                  onChange={(e) => set("link_url", e.target.value)}
                />
              </div>

              <label className="text-ink flex items-center justify-between gap-2 text-xs font-semibold sm:col-span-2">
                ظاهر على الموقع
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
              <Button onClick={save} disabled={saving || !form.image_url}>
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
