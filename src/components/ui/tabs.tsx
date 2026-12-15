"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "grid gap-gutter-xs rounded-md border border-outline-variant bg-surface-container-lowest p-1",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "rounded px-3 py-1.5 text-center font-mono text-label-sm text-on-surface-variant",
      "transition-colors duration-state-change ease-state-change hover:bg-surface-container hover:text-on-surface",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
      "data-[state=active]:bg-primary data-[state=active]:text-on-primary data-[state=active]:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = TabsPrimitive.Content;
