import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.97] relative overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.6)] hover:brightness-110 border border-primary/20",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[0_0_20px_-5px_rgba(217,119,6,0.4)] hover:shadow-[0_0_30px_-5px_rgba(217,119,6,0.6)] hover:brightness-110 border border-secondary/20",
        outline:
          "border border-border/50 text-foreground bg-background/50 backdrop-blur-sm hover:bg-muted/50 hover:border-border hover:shadow-sm",
        ghost: "text-foreground hover:bg-muted/50 hover:text-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-md hover:brightness-110 border border-destructive/20",
        glass:
          "bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 text-foreground hover:bg-white/20 dark:hover:bg-white/10 shadow-sm",
        gold: "bg-linear-to-r from-amber-600 to-amber-500 text-white shadow-[0_0_20px_-5px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_-5px_rgba(245,158,11,0.6)] hover:brightness-110 border border-amber-400/20",
        gradient:
          "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.6)] hover:brightness-110 border border-emerald-400/20",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        xl: "h-14 px-10 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
