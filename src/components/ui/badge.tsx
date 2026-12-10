import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-teal-900 text-cream",
        turquoise: "border-transparent bg-turquoise/25 text-teal-900",
        cream: "border-teddy/30 bg-cream text-teal-900",
        pink: "border-transparent bg-pink/50 text-teal-900",
        lavender: "border-transparent bg-lavender/35 text-teal-900",
        outline: "border-line bg-white text-muted",
        success: "border-emerald-200 bg-emerald-50 text-emerald-700",
        muted: "border-line bg-page text-muted",
        danger: "border-red-200 bg-red-50 text-red-700",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
