import * as React from "react";
import { cn } from "@/lib/utils";

type DivProps = React.HTMLAttributes<HTMLDivElement>;

export const Card = React.forwardRef<HTMLDivElement, DivProps & { interactive?: boolean; as?: "div" | "article" }>(
  ({ className, interactive, as: Comp = "div", ...props }, ref) => (
    <Comp
      ref={ref}
      className={cn(
        "surface-edge flex flex-col rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg",
        interactive &&
          "transition-[border-color,transform,box-shadow] duration-surface-enter ease-surface-enter hover:-translate-y-0.5 hover:border-surface-container-highest hover:shadow-[0_12px_32px_-16px_rgba(77,142,255,0.25)]",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <header className={cn("flex items-start justify-between gap-gutter-sm", className)} {...props} />
);

export const CardFooter = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <footer
    className={cn("mt-auto flex items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md", className)}
    {...props}
  />
);
