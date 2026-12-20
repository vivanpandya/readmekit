
"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
} from "react";

export type SwitchSize = "sm" | "md" | "lg";

interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  size?: SwitchSize;
  label?: string;
  description?: string;
  disabled?: boolean;
  labelPosition?: "left" | "right";
}

const sizeStyles: Record<
  SwitchSize,
  { track: string; thumb: string; translate: string }
> = {
  sm: {
    track: "h-4 w-7",
    thumb: "h-3 w-3",
    translate: "translate-x-3",
  },
  md: {
    track: "h-5 w-9",
    thumb: "h-4 w-4",
    translate: "translate-x-4",
  },
  lg: {
    track: "h-6 w-11",
    thumb: "h-5 w-5",
    translate: "translate-x-5",
  },
};

const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      onCheckedChange,
      size = "md",
      label,
      description,
      disabled = false,
      labelPosition = "right",
      className = "",
      id,
      ...props
    },
    ref
  ) => {
    const switchId = id ?? "readmekit-switch";
    const styles = sizeStyles[size];

    const switchControl = (
      <button
        ref={ref}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : "Toggle setting"}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={`
          relative inline-flex shrink-0 items-center rounded-full
          transition-colors duration-200
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-primary focus-visible:ring-offset-2
          focus-visible:ring-offset-canvas
          disabled:cursor-not-allowed disabled:opacity-50
          ${styles.track}
          ${checked ? "bg-primary" : "bg-[#484F58]"}
          ${className}
        `}
        {...props}
      >
        <span
          className={`
            pointer-events-none inline-block rounded-full
            bg-white shadow-sm transition-transform duration-200
            ${styles.thumb}
            ${checked ? styles.translate : "translate-x-0.5"}
          `}
        />
      </button>
    );

    if (!label && !description) {
      return switchControl;
    }

    const labelContent = (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={switchId}
            className="cursor-pointer text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}

        {description && (
          <p className="text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    );

    return (
      <div className="flex items-center justify-between gap-4">
        {labelPosition === "left" && labelContent}
        {switchControl}
        {labelPosition === "right" && labelContent}
      </div>
    );
  }
);

Switch.displayName = "Switch";

export default Switch;
