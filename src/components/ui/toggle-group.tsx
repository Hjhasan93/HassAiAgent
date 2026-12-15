"use client";

import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";

export const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Root ref={ref} className={cn("flex flex-wrap items-center gap-gutter-sm", className)} {...props} />
));
ToggleGroup.displayName = "ToggleGroup";

/** Chip-style toggle — the filter/scope pill from the Kestrel design. */
export const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    className={cn(
      "inline-flex h-8 items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-low px-3.5 font-label text-label-md text-on-surface-variant",
      "transition-[background-color,border-color,color] duration-state-change ease-state-change",
      "hover:border-primary hover:text-on-surface",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
      "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-on-primary",
      className,
    )}
    {...props}
  />
));
ToggleGroupItem.displayName = "ToggleGroupItem";
