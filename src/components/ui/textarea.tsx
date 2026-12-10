import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink shadow-sm transition placeholder:text-muted/70 focus-visible:border-teal-700 focus-visible:ring-2 focus-visible:ring-turquoise/50 focus-visible:outline-none",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
