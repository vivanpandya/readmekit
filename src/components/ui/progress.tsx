
import {
  forwardRef,
  type HTMLAttributes,
} from "react";

export type ProgressVariant =
  | "default"
  | "success"
  | "warning"
  | "danger";

export type ProgressSize = "sm" | "md" | "lg";

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: ProgressVariant;
  progressSize?: ProgressSize;
  showValue?: boolean;
  label?: string;
  animated?: boolean;
}

const variantStyles: Record<ProgressVariant, string> = {
  default: "bg-primary",
  success: "bg-privacy",
  warning: "bg-amber-400",
  danger: "bg-red-500",
};

const sizeStyles: Record<ProgressSize, string> = {
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
};

const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value,
      max = 100,
      variant = "default",
      progressSize = "md",
      showValue = false,
      label,
      animated = false,
      className = "",
      ...props
    },
    ref
  ) => {
    const safeMax = max > 0 ? max : 100;
    const percentage = Math.min(
      100,
      Math.max(0, (value / safeMax) * 100)
    );

    return (
      <div
        className={`w-full ${className}`}
        ref={ref}
        {...props}
      >
        {(label || showValue) && (
          <div className="mb-2 flex items-center justify-between gap-3">
            {label && (
              <span className="text-sm font-medium text-foreground">
                {label}
              </span>
            )}

            {showValue && (
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {Math.round(percentage)}%
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-label={label || "Progress"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percentage)}
          className={`
            w-full overflow-hidden rounded-full
            bg-border
            ${sizeStyles[progressSize]}
          `}
        >
          <div
            className={`
              h-full rounded-full transition-all duration-300 ease-out
              ${variantStyles[variant]}
              ${animated ? "animate-pulse" : ""}
            `}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);

Progress.displayName = "Progress";

export default Progress;
