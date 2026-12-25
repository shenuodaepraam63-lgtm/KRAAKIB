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
        "border-line flex flex-col items-center justify-center gap-4 rounded-3xl border bg-white px-6 py-20 text-center shadow-[0_40px_80px_-60px_rgba(42,15,27,0.5)]",
        className
      )}
    >
      <span className="bg-pink-soft rounded-full px-3.5 py-1 text-[10.5px] font-bold tracking-[0.16em] text-teal-700 uppercase">
        Karakeeb
      </span>
      <div className="space-y-2">
        <h3 className="text-ink text-[1.6rem] leading-snug font-extrabold">{title}</h3>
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
