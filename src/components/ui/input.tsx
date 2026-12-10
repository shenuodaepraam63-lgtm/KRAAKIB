import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-line bg-white px-4 py-2 text-sm text-ink shadow-sm transition placeholder:text-muted/70 focus-visible:border-teal-700 focus-visible:ring-2 focus-visible:ring-turquoise/50 focus-visible:outline-none disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

export { Input };
