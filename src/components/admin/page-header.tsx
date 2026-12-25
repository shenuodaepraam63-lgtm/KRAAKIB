import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-pink-soft px-2.5 py-1 text-[10px] font-bold text-teal-800 ring-1 ring-line-strong">
          <Sparkles className="size-3" /> إدارة المتجر
        </div>
        <h1 className="text-ink text-2xl font-bold tracking-tight sm:text-[30px]">{title}</h1>
        {description && <p className="text-muted mt-1.5 text-sm leading-6">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
