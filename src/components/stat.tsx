import { cn } from "@/lib/utils";

type StatProps = { value: string; label: string; size?: "sm" | "lg"; className?: string };

/** Metric tile. `lg` = headline metric card, `sm` = inline capability metric. */
export function Stat({ value, label, size = "sm", className }: StatProps) {
  if (size === "lg") {
    return (
      <div className={cn("flex flex-col gap-gutter-xs", className)}>
        <span className="font-display text-headline-lg tabular-nums text-primary">{value}</span>
        <p className="font-body text-body-md text-on-surface-variant">{label}</p>
      </div>
    );
  }
  return (
    <div className={cn("rounded border border-outline-variant bg-surface-container p-3", className)}>
      <div className="font-headline text-title-md tabular-nums text-primary">{value}</div>
      <div className="font-body text-body-sm text-on-surface-variant">{label}</div>
    </div>
  );
}
