import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0 [dir=rtl]:tracking-[0.08em]",
  {
    variants: {
      variant: {
        default:
          "border border-teal-700 bg-teal-700 text-cream shadow-[0_10px_24px_-14px_rgba(32,18,22,0.5)] hover:bg-teal-800 hover:border-teal-800",
        solid:
          "border border-teal-900 bg-teal-900 text-cream hover:bg-teal-800 hover:border-teal-800",
        outline:
          "border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-paper",
        light:
          "border border-cream/40 bg-transparent text-cream hover:bg-cream hover:text-[#190510]",
        cream:
          "border border-cream bg-cream text-[#190510] hover:bg-transparent hover:text-cream",
        link: "px-0 text-ink underline-offset-4 hover:underline",
        ghost: "text-ink hover:bg-ink/5",
        danger: "border border-red-700 bg-red-700 text-white hover:bg-red-800",
      },
      size: {
        default: "h-11 px-7",
        sm: "h-9 px-5 text-[10px]",
        lg: "h-[3.25rem] px-9",
        icon: "size-10",
        iconSm: "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
