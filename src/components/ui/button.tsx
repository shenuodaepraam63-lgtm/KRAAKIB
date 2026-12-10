import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-teal-900 text-cream shadow-soft hover:bg-teal-800 hover:shadow-lift",
        accent:
          "bg-turquoise text-teal-900 shadow-soft hover:bg-turquoise-soft hover:shadow-lift",
        outline:
          "border border-teal-900/25 bg-transparent text-teal-900 hover:border-teal-900 hover:bg-teal-900/5",
        cream:
          "bg-cream text-teal-900 shadow-soft hover:bg-cream/80",
        pink: "bg-pink text-teal-900 shadow-soft hover:bg-pink-soft",
        ghost: "text-teal-900 hover:bg-teal-900/5",
        link: "text-teal-800 underline-offset-4 hover:underline",
        danger: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-13 px-8 text-base",
        icon: "size-10",
        iconSm: "size-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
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
