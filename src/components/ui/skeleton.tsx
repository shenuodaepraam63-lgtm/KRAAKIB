import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-teal-900/5", className)}
      {...props}
    />
  );
}

export { Skeleton };
