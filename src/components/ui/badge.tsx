import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 border border-transparent",
  {
    variants: {
      variant: {
        default:
          "bg-primary/10 text-primary hover:bg-primary/20 hover:border-primary/30",
        secondary:
          "bg-secondary/10 text-secondary hover:bg-secondary/20 hover:border-secondary/30",
        success:
          "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/30",
        warning:
          "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 hover:bg-amber-500/25 hover:border-amber-500/30",
        destructive:
          "bg-red-500/15 text-red-700 dark:bg-red-500/20 dark:text-red-300 hover:bg-red-500/25 hover:border-red-500/30",
        outline: "border border-border text-foreground hover:bg-muted/50",
        farmer:
          "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/30",
        lab: "bg-blue-500/15 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 hover:bg-blue-500/25 hover:border-blue-500/30",
        manufacturer:
          "bg-purple-500/15 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300 hover:bg-purple-500/25 hover:border-purple-500/30",
        fpo: "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 hover:bg-amber-500/25 hover:border-amber-500/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
