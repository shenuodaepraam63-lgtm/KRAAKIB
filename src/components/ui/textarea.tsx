import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "border-line-strong text-ink placeholder:text-muted/80 focus-visible:ring-pink-soft flex min-h-24 w-full rounded-xl border bg-white px-4 py-3 text-sm transition focus-visible:border-teal-700 focus-visible:ring-4 focus-visible:outline-none",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
