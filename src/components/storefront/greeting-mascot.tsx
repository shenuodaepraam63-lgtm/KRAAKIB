"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

export function GreetingMascot() {
  const pathname = usePathname();

  return (
    <div key={pathname} className="greeting-mascot absolute inset-0">
      <Image
        src="/images/mascot-christmas.png"
        alt=""
        fill
        sizes="(max-width: 768px) 128px, 176px"
        className="object-contain object-bottom"
        priority
      />
      <Image
        src="/images/mascot-christmas-wave.png"
        alt=""
        fill
        sizes="(max-width: 768px) 128px, 176px"
        className="mascot-wave-frame object-contain object-bottom"
        aria-hidden="true"
      />
    </div>
  );
}
