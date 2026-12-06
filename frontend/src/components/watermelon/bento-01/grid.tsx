import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export const bentoCardClass = cn(
  'group relative flex flex-col justify-between overflow-hidden rounded-xl bg-muted p-4 lg:p-6 duration-300 antialiased',
  'shadow-[inset_0_0_2px_2px_rgba(255,255,255,1),inset_0_0_0_1px_rgba(0,0,0,0.2),0px_0px_0px_1px_rgba(0,0,0,0.08),0px_1px_2px_-1px_rgba(0,0,0,0.08),0px_2px_4px_0px_rgba(0,0,0,0.06)]',
  'dark:shadow-[inset_0_0_2px_2px_rgba(255,255,255,0.04),inset_0_0_0_1px_rgba(255,255,255,0.08),0px_0px_0px_1px_rgba(255,255,255,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.5),0px_2px_4px_0px_rgba(0,0,0,0.4)]',
);

export function BentoGrid({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3", className)} {...props} />;
}

export function BentoCard({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn(bentoCardClass, "min-w-0", className)} {...props} />;
}
