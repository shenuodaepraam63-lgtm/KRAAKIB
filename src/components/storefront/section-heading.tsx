import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "start",
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center",
        className
      )}
    >
      <div className={cn("max-w-xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <span className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teddy">
            <span className="h-px w-6 bg-teddy/50" />
            {eyebrow}
          </span>
        )}
        <h2 className="text-3xl text-teal-900 sm:text-4xl">{title}</h2>
        {subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
