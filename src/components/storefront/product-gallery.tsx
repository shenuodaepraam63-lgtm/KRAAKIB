"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  alt,
}: {
  images: { id: string; url: string }[];
  alt: string;
}) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [{ id: "fallback", url: "/images/hero.jpg" }];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto md:w-24 md:flex-col md:overflow-visible">
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${alt} ${i + 1}`}
              className={cn(
                "relative aspect-[4/5] w-16 shrink-0 overflow-hidden border transition md:w-full",
                i === active
                  ? "border-ink"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden bg-[#f1ede4]">
        <Image
          src={list[active]?.url}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
