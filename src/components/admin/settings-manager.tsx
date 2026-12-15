"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { readApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { SiteSetting } from "@/types/db";

interface Field {
  key: string;
  label: string;
  hint?: string;
  type?: "text" | "textarea" | "number" | "url" | "tel" | "toggle";
  bilingual?: boolean;
  ltr?: boolean;
}

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "واتساب والتواصل",
    fields: [
      {
        key: "whatsapp_number",
        label: "رقم واتساب للأعمال",
        hint: "بصيغة دولية بدون + مثال: 201552992003",
        ltr: true,
      },
      { key: "contact_phone", label: "رقم التواصل المعروض", ltr: true },
      { key: "contact_email", label: "البريد الإلكتروني", type: "url", ltr: true },
    ],
  },
  {
    title: "الشحن",
    fields: [
      { key: "shipping_fee", label: "رسوم الشحن (ج.م)", type: "number" },
      { key: "free_shipping_threshold", label: "شحن مجاني فوق (ج.م)", type: "number" },
      { key: "shipping_note", label: "ملاحظة الشحن", type: "textarea", bilingual: true },
      {
        key: "delivery_estimate",
        label: "مدة التوصيل المتوقعة",
        type: "textarea",
        bilingual: true,
      },
    ],
  },
  {
    title: "السوشيال ميديا",
    fields: [
      { key: "instagram_url", label: "Instagram", type: "url", ltr: true },
      { key: "facebook_url", label: "Facebook", type: "url", ltr: true },
      { key: "tiktok_url", label: "TikTok", type: "url", ltr: true },
    ],
  },
  {
    title: "المظهر الموسمي",
    fields: [
      {
        key: "winter_theme",
        label: "الثيم الشتوي",
        hint: "فعّليه وقت الشتاء لإظهار ألوان الموسم الثلجية، الثلج على الشاشة، والدبدوب بابا نويل والأشجار. الإعداد يدوي ويمكن إيقافه في أي وقت.",
        type: "toggle",
      },
    ],
  },
  {
    title: "المحتوى العام",
    fields: [
      { key: "brand_name", label: "اسم البراند", bilingual: true },
      { key: "mascot_image", label: "صورة التميمة (رابط)", ltr: true },
      { key: "collection_eyebrow", label: "سطر أعلى صفحة الكولكشن", bilingual: true },
      {
        key: "announcement_bar",
        label: "شريط الإعلان أعلى الموقع",
        type: "textarea",
        bilingual: true,
      },
      {
        key: "brand_story_ar",
        label: "حكاية العلامة (الرئيسية)",
        type: "textarea",
        bilingual: true,
      },
      { key: "about_ar", label: "نص من نحن", type: "textarea", bilingual: true },
    ],
  },
];

async function failMessage(res: Response, fallback = "فشل الحفظ") {
  const message = await readApiError(res);
  return message || fallback;
}

export function SettingsManager({ settings }: { settings: SiteSetting[] }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, { ar: string; en: string }>>(() => {
    const map: Record<string, { ar: string; en: string }> = {};
    for (const group of GROUPS)
      for (const field of group.fields) {
        const row = settings.find((s) => s.key === field.key);
        map[field.key] = { ar: row?.value_ar ?? "", en: row?.value_en ?? "" };
      }
    return map;
  });
  const [saving, setSaving] = useState(false);

  function set(key: string, lang: "ar" | "en", value: string) {
    setValues((v) => ({ ...v, [key]: { ...v[key], [lang]: value } }));
  }

  async function save() {
    setSaving(true);
    try {
      const payload = Object.entries(values).map(([key, v]) => ({
        key,
        value_ar: v.ar || null,
        value_en: v.en || null,
      }));
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values: payload }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      toast.success("تم حفظ الإعدادات");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {GROUPS.map((group) => (
        <section
          key={group.title}
          className="border-line rounded-none border bg-white p-4"
        >
          <h2 className="text-ink mb-3 text-lg">{group.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {group.fields.map((field) => (
              <div
                key={field.key}
                className={
                  field.bilingual || field.type === "textarea" ? "md:col-span-2" : ""
                }
              >
                <Label htmlFor={`${field.key}-ar`}>{field.label}</Label>
                {field.hint && (
                  <p className="text-muted mb-1 text-[10px]">{field.hint}</p>
                )}
                <div
                  className={
                    field.bilingual ? "mt-1.5 grid gap-2 md:grid-cols-2" : "mt-1.5"
                  }
                >
                  {field.type === "toggle" ? (
                    <label className="border-line flex min-h-11 items-center justify-between gap-3 rounded-xl border bg-[#fbf8f2] px-3 py-2 text-sm">
                      <span className="text-ink-soft">
                        {values[field.key]?.ar === "true"
                          ? "مفعّل — يظهر على المتجر"
                          : "متوقف — الشكل الأساسي ظاهر"}
                      </span>
                      <input
                        type="checkbox"
                        checked={values[field.key]?.ar === "true"}
                        onChange={(event) => {
                          const value = event.target.checked ? "true" : "false";
                          set(field.key, "ar", value);
                          set(field.key, "en", value);
                        }}
                        className="size-5 accent-teal-800"
                      />
                    </label>
                  ) : field.type === "textarea" ? (
                    <Textarea
                      id={`${field.key}-ar`}
                      value={values[field.key]?.ar ?? ""}
                      onChange={(e) =>
                        set("ar" === "ar" ? field.key : field.key, "ar", e.target.value)
                      }
                      dir={field.bilingual ? "rtl" : undefined}
                    />
                  ) : (
                    <Input
                      id={`${field.key}-ar`}
                      type={field.type === "number" ? "number" : "text"}
                      dir={field.ltr ? "ltr" : undefined}
                      value={values[field.key]?.ar ?? ""}
                      onChange={(e) => set(field.key, "ar", e.target.value)}
                    />
                  )}
                  {field.bilingual &&
                    (field.type === "textarea" ? (
                      <Textarea
                        value={values[field.key]?.en ?? ""}
                        dir="ltr"
                        onChange={(e) => set(field.key, "en", e.target.value)}
                      />
                    ) : (
                      <Input
                        value={values[field.key]?.en ?? ""}
                        dir="ltr"
                        onChange={(e) => set(field.key, "en", e.target.value)}
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={save} disabled={saving} size="lg">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          حفظ الإعدادات
        </Button>
      </div>
    </div>
  );
}
