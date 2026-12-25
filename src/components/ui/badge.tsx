import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-ink bg-ink text-paper",
        turquoise: "border-teal-900/20 bg-turquoise-soft text-ink",
        cream: "border-teddy/30 bg-cream text-[#190510]",
        pink: "border-pink/50 bg-pink-soft text-ink",
        lavender: "border-lavender/40 bg-lavender-soft text-ink",
        outline: "border-line-strong bg-transparent text-muted",
        success: "border-emerald-700/25 bg-emerald-50 text-emerald-800",
        muted: "border-line bg-paper text-muted",
        danger: "border-red-700/25 bg-red-50 text-red-700",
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
