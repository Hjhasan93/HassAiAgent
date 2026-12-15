import { cva, type VariantProps } from "class-variance-authority";

/** Kept separate from <Button> so Server Components can style links as buttons. */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-gutter-sm whitespace-nowrap rounded font-label",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-state-change ease-state-change",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "active:translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-on-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.4)] hover:bg-secondary",
        secondary:
          "border border-outline-variant bg-surface-container text-on-surface hover:border-primary hover:bg-surface-container-high",
        subtle:
          "border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary hover:text-on-surface",
        ghost: "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
      },
      size: {
        sm: "h-8 px-3 text-label-md",
        md: "h-9 px-4 text-label-md",
        lg: "h-11 px-5 text-label-lg",
        icon: "h-9 w-9 text-title-md",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
