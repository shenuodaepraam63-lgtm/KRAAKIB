import Image from "next/image";
import { cn } from "@/lib/utils";

export function Mascot({
  size = 160,
  className,
  floating = false,
  priority = false,
}: {
  size?: number;
  className?: string;
  floating?: boolean;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative select-none",
        floating && "animate-float-soft",
        className
      )}
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-full bg-turquoise/25 blur-2xl" aria-hidden />
      <Image
        src="/images/mascot.png"
        alt="KRAAKIB crowned bear mascot"
        width={size}
        height={size}
        priority={priority}
        className="relative size-full rounded-full object-cover ring-4 ring-cream"
      />
    </div>
  );
}
