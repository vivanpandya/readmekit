
import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { AlertCircle } from "lucide-react";

export type InputVariant = "default" | "filled";
export type InputSize = "sm" | "md" | "lg";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  variant?: InputVariant;
  inputSize?: InputSize;
  fullWidth?: boolean;
}

const sizeStyles: Record<InputSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3.5 text-sm",
  lg: "h-12 px-4 text-base",
};

const variantStyles: Record<InputVariant, string> = {
  default: "bg-canvas",
  filled: "bg-secondary",
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      description,
      error,
      leftIcon,
      rightIcon,
      variant = "default",
      inputSize = "md",
      fullWidth = true,
      className = "",
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId =
      id ?? (label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

    return (
      <div className={fullWidth ? "w-full" : "w-fit"}>
        {label && (
          <label
            htmlFor={inputId}
            className="mb-2 block text-sm font-medium text-foreground"
          >
            {label}
            {props.required && (
              <span className="ml-1 text-red-400">*</span>
            )}
          </label>
        )}

        <div
          className={`
            relative flex items-center rounded-lg border
            transition-all duration-200
            ${variantStyles[variant]}
            ${
              error
                ? "border-red-500 focus-within:border-red-500"
                : "border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
            }
            ${disabled ? "cursor-not-allowed opacity-50" : ""}
          `}
        >
          {leftIcon && (
            <span className="pointer-events-none ml-3 flex shrink-0 items-center text-muted-foreground">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${inputId}-error`
                : description
                  ? `${inputId}-description`
                  : undefined
            }
            className={`
              min-w-0 flex-1 rounded-lg border-0 bg-transparent
              text-foreground outline-none placeholder:text-[#6E7681]
              disabled:cursor-not-allowed
              ${sizeStyles[inputSize]}
              ${leftIcon ? "pl-2" : ""}
              ${rightIcon ? "pr-2" : ""}
              ${className}
            `}
            {...props}
          />

          {rightIcon && (
            <span className="mr-3 flex shrink-0 items-center text-muted-foreground">
              {rightIcon}
            </span>
          )}
        </div>

        {error ? (
          <p
            id={`${inputId}-error`}
            className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
          >
            <AlertCircle size={13} />
            {error}
          </p>
        ) : description ? (
          <p
            id={`${inputId}-description`}
            className="mt-1.5 text-xs text-muted-foreground"
          >
            {description}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
