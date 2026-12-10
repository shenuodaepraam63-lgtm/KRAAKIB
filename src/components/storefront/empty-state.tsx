import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-line flex flex-col items-center justify-center gap-4 border bg-white px-6 py-20 text-center",
        className
      )}
    >
      <span className="text-muted text-[10px] tracking-[0.28em] uppercase">Karakeeb</span>
      <div className="space-y-2">
        <h3 className="display-md text-ink text-[1.7rem]">{title}</h3>
        {body && (
          <p className="text-muted mx-auto max-w-sm text-[13px] leading-relaxed">
            {body}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
