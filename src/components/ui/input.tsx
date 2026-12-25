import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "border-line-strong text-ink placeholder:text-muted/80 focus-visible:ring-pink-soft flex h-11 w-full rounded-xl border bg-white px-4 py-2 text-sm transition focus-visible:border-teal-700 focus-visible:ring-4 focus-visible:outline-none disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}

export { Input };
