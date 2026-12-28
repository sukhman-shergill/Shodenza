import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  actionLink?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionLink,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-10 text-center border-2 border-dashed border-border/60 rounded-2xl bg-muted/20 hover:bg-muted/40 transition-colors duration-300",
        className,
      )}
    >
      <div className="flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-background shadow-sm ring-1 ring-border/50">
        <Icon className="w-10 h-10 text-muted-foreground opacity-70" />
      </div>
      <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-3 text-base text-muted-foreground max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && (actionLink || onAction) && (
        <div className="mt-8">
          {actionLink ? (
            <Link href={actionLink}>
              <Button
                size="lg"
                className="rounded-full px-8 shadow-sm hover:shadow-md transition-all"
              >
                {actionLabel}
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              onClick={onAction}
              className="rounded-full px-8 shadow-sm hover:shadow-md transition-all"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
