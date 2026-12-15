"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

/**
 * The crowned bear Santa — Karakeeb's mascots are teddy bears dressed for
 * the season. The base frame stays put; a wave frame overlays it for one
 * animation (~3s, runs once per visit) — the bear gives a wave when the
 * scene arrives. Re-mounts on navigation so the wave replays.
 */
export function SantaBear({
  alt,
  className = "",
}: {
  alt: string;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <div key={pathname} className={`santa-bear relative ${className}`}>
      <Image
        src="/images/santa-bear.png"
        alt={alt}
        fill
        sizes="(min-width: 768px) 240px, 160px"
        className="object-contain object-bottom"
        style={{ filter: "drop-shadow(0 10px 18px rgba(3, 12, 18, 0.55))" }}
      />
      <Image
        src="/images/santa-bear-wave.png"
        alt=""
        fill
        sizes="(min-width: 768px) 240px, 160px"
        aria-hidden="true"
        className="santa-bear-wave object-contain object-bottom"
      />
    </div>
  );
}
