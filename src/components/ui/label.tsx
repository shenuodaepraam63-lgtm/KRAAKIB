"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn(
        "text-ink-soft text-[10px] font-semibold tracking-[0.18em] uppercase [dir=rtl]:tracking-[0.04em]",
        className
      )}
      {...props}
    />
  );
}

export { Label };
