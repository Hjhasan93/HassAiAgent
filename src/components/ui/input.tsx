import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: string;
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, invalid, ...props }, ref) => (
    <div className="relative flex items-center">
      {icon && (
        <Icon
          name={icon}
          className={cn(
            "pointer-events-none absolute left-3.5 text-on-surface-variant transition-colors duration-state-change",
            invalid && "text-error",
          )}
        />
      )}
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "form-input h-11 w-full rounded border border-outline-variant bg-surface-container-lowest px-3.5 font-body text-body-md text-on-surface",
          "placeholder:text-outline transition-[border-color,box-shadow] duration-state-change ease-state-change",
          "hover:border-surface-container-highest focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
          "aria-[invalid]:border-error aria-[invalid]:focus:ring-error",
          icon && "pl-10",
          className,
        )}
        {...props}
      />
    </div>
  ),
);
Input.displayName = "Input";
