import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("bg-ink/[0.06] animate-pulse", className)} {...props} />;
}

export { Skeleton };
