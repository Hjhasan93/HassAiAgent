import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-gutter-sm whitespace-nowrap font-mono text-label-sm uppercase tabular-nums",
  {
    variants: {
      variant: {
        success: "rounded-full bg-success-container text-on-success-container",
        primary: "rounded bg-primary-container text-on-primary-container",
        tag: "rounded border border-outline-variant bg-surface-container text-on-surface-variant normal-case",
        outline: "rounded-full border border-outline-variant bg-surface-container-low text-on-surface-variant",
      },
      size: {
        sm: "px-2.5 py-1",
        md: "px-3 py-1.5",
      },
    },
    defaultVariants: { variant: "primary", size: "sm" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Renders a static status dot before the label. */
  dot?: boolean;
}

export function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-success"
        />
      )}
      {children}
    </span>
  );
}

export { badgeVariants };
