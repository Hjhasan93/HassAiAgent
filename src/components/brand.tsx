import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "surface-edge flex h-8 w-8 items-center justify-center rounded border border-outline-variant bg-primary-container",
        className,
      )}
    >
      <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    </span>
  );
}

export function Logo({ className, href = "/#overview" }: { className?: string; href?: string }) {
  return (
    <a href={href} className={cn("group flex shrink-0 items-center gap-gutter-sm rounded", className)} aria-label="Kestrel AI home">
      <LogoMark className="transition-colors duration-state-change group-hover:border-primary" />
      <span className="font-headline text-title-md text-on-surface">Kestrel AI</span>
    </a>
  );
}
