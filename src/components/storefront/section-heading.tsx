import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Centered section header: small rose eyebrow, big title, muted line.
 * Mirrors the reference rhythm (eyebrow → title → subtitle).
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "center",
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
        "mb-9 flex flex-col gap-5 md:mb-12",
        align === "center"
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="section-title">{title}</h2>
        {subtitle ? (
          <p
            className={cn(
              "text-muted mt-3 text-[13.5px] leading-relaxed md:text-sm",
              align === "center" && "mx-auto max-w-md"
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
