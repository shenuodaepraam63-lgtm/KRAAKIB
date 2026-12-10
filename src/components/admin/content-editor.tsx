"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Save, Upload, Link2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { describeApiError } from "@/lib/api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CONTENT_SCHEMA, type ContentField } from "@/config/content-schema";
import { cn } from "@/lib/utils";
import type { SiteSetting } from "@/types/db";

type Values = Record<string, { ar: string; en: string }>;

async function failMessage(res: Response, fallback = "فشل الحفظ") {
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: unknown;
  };
  return describeApiError(data.error, data.details) || fallback;
}

export function ContentEditor({ settings }: { settings: SiteSetting[] }) {
  const router = useRouter();
  const [activeGroup, setActiveGroup] = useState(CONTENT_SCHEMA[0].id);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Values>(() => {
    const map: Values = {};
    for (const group of CONTENT_SCHEMA) {
      for (const field of group.fields) {
        const row = settings.find((s) => s.key === field.key);
        map[field.key] = { ar: row?.value_ar ?? "", en: row?.value_en ?? "" };
      }
    }
    return map;
  });

  const group = CONTENT_SCHEMA.find((g) => g.id === activeGroup)!;

  function set(key: string, lang: "ar" | "en", value: string) {
    setValues((v) => ({ ...v, [key]: { ...v[key], [lang]: value } }));
  }

  async function save() {
    setSaving(true);
    try {
      const payload = ALL_KEYS(values).map((key) => ({
        key,
        value_ar: values[key].ar || null,
        value_en: values[key].en || null,
      }));
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values: payload }),
      });
      if (!res.ok) throw new Error(await failMessage(res));
      await fetch("/api/admin/settings/revalidate", { method: "POST" }).catch(() => null);
      toast.success("تم الحفظ — التغييرات ظاهرة على الموقع");
      router.refresh();
    } catch {
      toast.error("فشل الحفظ — تأكد من الاتصال بقاعدة البيانات");
    } finally {
      setSaving(false);
    }
  }

  const dirtyCount = ALL_KEYS(values).filter((key) => {
    const row = settings.find((s) => s.key === key);
    return (
      (row?.value_ar ?? "") !== values[key].ar || (row?.value_en ?? "") !== values[key].en
    );
  }).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      {/* group nav */}
      <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:h-fit lg:flex-col lg:overflow-visible">
        {CONTENT_SCHEMA.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGroup(g.id)}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2.5 text-start text-[12.5px] font-semibold transition",
              activeGroup === g.id
                ? "text-cream bg-teal-900"
                : "text-ink-soft hover:bg-cream/60"
            )}
          >
            {g.title}
          </button>
        ))}
      </nav>

      <div className="space-y-4">
        <div className="border-line rounded-xl border bg-white p-5">
          <div className="mb-4">
            <h2 className="text-ink text-lg font-semibold">{group.title}</h2>
            <p className="text-muted text-[12px]">{group.description}</p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {group.fields.map((field) => (
              <FieldEditor
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={set}
              />
            ))}
          </div>
        </div>

        <div className="border-line sticky bottom-3 flex items-center justify-between gap-3 rounded-xl border bg-white/95 p-3 backdrop-blur">
          <p className="text-muted text-[11.5px]">
            {dirtyCount > 0
              ? `${dirtyCount} حقل متغيّر لم يتم حفظه`
              : "كل التغييرات محفوظة"}
          </p>
          <div className="flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <a href="/ar" target="_blank" rel="noreferrer">
                <ExternalLink className="size-3.5" /> معاينة
              </a>
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              حفظ التغييرات
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ALL_KEYS(values: Values) {
  return Object.keys(values);
}

function FieldEditor({
  field,
  value,
  onChange,
}: {
  field: ContentField;
  value: { ar: string; en: string };
  onChange: (key: string, lang: "ar" | "en", value: string) => void;
}) {
  const wide = field.bilingual || field.type === "textarea" || field.type === "image";

  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label htmlFor={`${field.key}-ar`}>{field.label}</Label>
        <code className="text-muted/70 text-[9.5px]">{field.key}</code>
      </div>
      {field.hint && <p className="text-muted mb-1.5 text-[10.5px]">{field.hint}</p>}

      {field.type === "image" ? (
        <ValueImage
          value={value.ar}
          onChange={(next) => {
            onChange(field.key, "ar", next);
            onChange(field.key, "en", next);
          }}
        />
      ) : field.bilingual ? (
        <div className="grid gap-2 md:grid-cols-2">
          <div className="space-y-1">
            <span className="text-muted text-[9.5px] font-semibold tracking-widest uppercase">
              العربية
            </span>
            {field.type === "textarea" ? (
              <Textarea
                id={`${field.key}-ar`}
                dir="rtl"
                value={value.ar}
                onChange={(e) => onChange(field.key, "ar", e.target.value)}
              />
            ) : (
              <Input
                id={`${field.key}-ar`}
                dir="rtl"
                value={value.ar}
                onChange={(e) => onChange(field.key, "ar", e.target.value)}
              />
            )}
          </div>
          <div className="space-y-1">
            <span className="text-muted text-[9.5px] font-semibold tracking-widest uppercase">
              English
            </span>
            {field.type === "textarea" ? (
              <Textarea
                dir="ltr"
                value={value.en}
                onChange={(e) => onChange(field.key, "en", e.target.value)}
              />
            ) : (
              <Input
                dir="ltr"
                value={value.en}
                onChange={(e) => onChange(field.key, "en", e.target.value)}
              />
            )}
          </div>
        </div>
      ) : field.type === "textarea" ? (
        <Textarea
          id={`${field.key}-ar`}
          value={value.ar}
          onChange={(e) => onChange(field.key, "ar", e.target.value)}
        />
      ) : (
        <Input
          id={`${field.key}-ar`}
          type={
            field.type === "number" ? "number" : field.type === "email" ? "email" : "text"
          }
          dir={field.key.includes("_link") || field.type === "link" ? "ltr" : undefined}
          value={value.ar}
          onChange={(e) => onChange(field.key, "ar", e.target.value)}
        />
      )}
    </div>
  );
}

/** Upload-or-URL image picker used for editorial images. */
function ValueImage({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "banners");
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) throw new Error(await failMessage(res));
      const data = (await res.json()) as { url: string };
      onChange(data.url);
      toast.success("تم رفع الصورة");
    } catch {
      toast.error("فشل رفع الصورة");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="border-line bg-cream relative size-24 overflow-hidden rounded-xl border">
        {value && <Image src={value} alt="" fill sizes="96px" className="object-cover" />}
      </div>
      <div className="space-y-2">
        <div className="flex gap-2">
          <label className="border-line text-ink hover:bg-cream inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold">
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            رفع صورة
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              const url = window.prompt("رابط الصورة", value);
              if (url !== null) onChange(url.trim());
            }}
            className="border-line text-ink hover:bg-cream inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold"
          >
            <Link2 className="size-3.5" /> رابط
          </button>
        </div>
        <Input
          value={value}
          dir="ltr"
          placeholder="/images/editorial-1.jpg"
          onChange={(e) => onChange(e.target.value)}
          className="h-9 text-[11px]"
        />
      </div>
    </div>
  );
}
