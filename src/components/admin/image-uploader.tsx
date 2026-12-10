"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";

export function ImageUploader({
  value,
  onChange,
  folder = "products",
  multiple = true,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: "products" | "categories" | "banners" | "misc";
  multiple?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of Array.from(files).slice(0, multiple ? 8 : 1)) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: نوع الملف غير مدعوم`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        toast.error(`${file.name}: الحجم أكبر من 5 ميجا`);
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { url: string };
        uploaded.push(data.url);
      } catch {
        toast.error(`فشل رفع ${file.name}`);
      }
    }
    setUploading(false);
    if (uploaded.length) onChange([...(multiple ? value : []), ...uploaded]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function addUrl() {
    const url = window.prompt("ألصق رابط صورة (مثال: /images/p-candle.jpg)");
    if (url?.trim()) onChange([...value, url.trim()]);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {value.map((url) => (
          <div
            key={url}
            className="border-line relative size-20 overflow-hidden rounded-none border"
          >
            <Image src={url} alt="" fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== url))}
              className="absolute end-1 top-1 rounded-full bg-white/90 p-0.5 text-red-600"
              aria-label="حذف الصورة"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="border-teddy/50 bg-cream/50 text-ink hover:bg-cream flex size-20 flex-col items-center justify-center gap-1 rounded-none border border-dashed text-[10px] font-semibold transition"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ImagePlus className="size-4" />
          )}
          رفع صورة
        </button>
      </div>
      <button
        type="button"
        onClick={addUrl}
        className="text-teddy text-[11px] font-semibold hover:underline"
      >
        أو استخدمي رابط صورة
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        multiple={multiple}
        className="hidden"
        onChange={(e) => upload(e.target.files)}
      />
    </div>
  );
}
