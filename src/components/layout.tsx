import * as React from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/** Page-width wrapper — keeps every section on the same 7xl grid and margins. */
export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-gutter-lg md:px-page-margin", className)} {...props} />;
}

type SectionProps = React.HTMLAttributes<HTMLElement> & { divider?: boolean; containerClassName?: string };

export function Section({ className, containerClassName, divider = true, children, ...props }: SectionProps) {
  return (
    <section className={className} {...props}>
      <Container className={cn("py-16 md:py-section", divider && "border-t border-outline-variant", containerClassName)}>
        <Reveal>{children}</Reveal>
      </Container>
    </section>
  );
}

type SectionHeaderProps = {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Optional right-aligned slot, e.g. filters. */
  aside?: React.ReactNode;
  id?: string;
  className?: string;
};

/** Eyebrow + headline + accent rule + lede. The recurring section header from the design. */
export function SectionHeader({ eyebrow, title, description, aside, id, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end", className)}>
      <div className="flex max-w-2xl flex-col gap-gutter-sm">
        {eyebrow && <span className="font-mono text-label-sm uppercase text-secondary">{eyebrow}</span>}
        <div className="flex items-center gap-gutter-md">
          <h2 id={id} className="text-balance font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
            {title}
          </h2>
          <span aria-hidden="true" className="hidden h-px w-24 shrink-0 bg-gradient-to-r from-primary to-transparent sm:block" />
        </div>
        {description && <p className="text-pretty font-body text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {aside}
    </div>
  );
}
