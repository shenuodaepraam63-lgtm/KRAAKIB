"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, Loader2, Upload, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface MediaFile {
  name: string;
  url: string;
  size: number | null;
  updated: string | null;
}

export function MediaLibrary({ initialFiles }: { initialFiles: MediaFile[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  async function upload(fileList: FileList | null) {
    if (!fileList?.length) return;
    setUploading(true);
    for (const file of Array.from(fileList)) {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "misc");
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { url: string; path: string };
        setFiles((prev) => [
          {
            name: data.path,
            url: data.url,
            size: file.size,
            updated: new Date().toISOString(),
          },
          ...prev,
        ]);
        toast.success(`تم رفع ${file.name}`);
      } catch {
        toast.error(`فشل رفع ${file.name}`);
      }
    }
    setUploading(false);
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      toast.success("تم نسخ الرابط");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      window.prompt("انسخ الرابط:", url);
    }
  }

  return (
    <div className="space-y-4">
      <div className="border-line flex items-center justify-between gap-3 rounded-xl border bg-white p-4">
        <p className="text-muted text-[12px]">
          {files.length} صورة · مسموح JPG / PNG / WebP / AVIF بحد أقصى 5 ميجا
        </p>
        <label className="text-cream inline-flex cursor-pointer items-center gap-2 rounded-full bg-teal-900 px-4 py-2 text-[11px] font-semibold">
          {uploading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Upload className="size-3.5" />
          )}
          رفع صور
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => upload(e.target.files)}
          />
        </label>
      </div>

      {files.length === 0 ? (
        <p className="border-line text-muted rounded-xl border border-dashed bg-white/60 py-16 text-center text-[12px]">
          لا توجد صور مرفوعة بعد.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {files.map((file) => (
            <div
              key={file.name}
              className="border-line overflow-hidden rounded-xl border bg-white"
            >
              <div className="bg-cream relative aspect-square">
                <Image
                  src={file.url}
                  alt={file.name}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5 p-2">
                <p
                  className="text-muted truncate text-[10px]"
                  dir="ltr"
                  title={file.name}
                >
                  {file.name.split("/").pop()}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => copy(file.url)}
                >
                  {copied === file.url ? (
                    <Check className="size-3" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  نسخ الرابط
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
