import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "border-line-strong text-ink placeholder:text-muted/80 focus-visible:border-ink flex min-h-24 w-full border bg-white px-3.5 py-3 text-sm transition focus-visible:outline-none",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
