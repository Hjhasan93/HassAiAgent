import { cn } from "@/lib/utils";

type IconProps = React.HTMLAttributes<HTMLSpanElement> & {
  /** Material Symbols ligature name, e.g. "calendar_today" */
  name: string;
  filled?: boolean;
};

/** Decorative Material Symbol. Sized by the surrounding font-size (defaults to title-md = 16px). */
export function Icon({ name, filled, className, style, ...props }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("material-symbols-outlined text-title-md", className)}
      style={filled ? { fontVariationSettings: '"FILL" 1, "wght" 400, "GRAD" 0, "opsz" 20', ...style } : style}
      {...props}
    >
      {name}
    </span>
  );
}
