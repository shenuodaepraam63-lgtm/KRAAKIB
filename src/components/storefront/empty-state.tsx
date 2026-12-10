import type { ReactNode } from "react";
import { Mascot } from "./mascot";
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
        "flex flex-col items-center justify-center gap-4 rounded-card border border-dashed border-teddy/40 bg-cream/50 px-6 py-16 text-center",
        className
      )}
    >
      <Mascot size={140} floating />
      <div className="space-y-1">
        <h3 className="text-2xl text-teal-900">{title}</h3>
        {body && <p className="mx-auto max-w-sm text-sm text-muted">{body}</p>}
      </div>
      {action}
    </div>
  );
}
