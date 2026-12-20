
"use client";

import {
  forwardRef,
  useId,
  useState,
  type SelectHTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronDown, AlertCircle } from "lucide-react";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export type SelectSize = "sm" | "md" | "lg";
export type SelectVariant = "default" | "filled";

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: string;
  description?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  selectSize?: SelectSize;
  variant?: SelectVariant;
  leftIcon?: ReactNode;
  fullWidth?: boolean;
}

const sizeStyles: Record<SelectSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3.5 text-sm",
  lg: "h-12 px-4 text-base",
};

const variantStyles: Record<SelectVariant, string> = {
  default: "bg-canvas",
  filled: "bg-secondary",
};

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      description,
      error,
      options,
      placeholder = "Select an option",
      selectSize = "md",
      variant = "default",
      leftIcon,
      fullWidth = true,
      className = "",
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const [hasValue, setHasValue] = useState(
      Boolean(props.value ?? props.defaultValue)
    );

    const helperId = error
      ? `${selectId}-error`
      : description
        ? `${selectId}-description`
        : undefined;

    return (
      <div className={fullWidth ? "w-full" : "w-fit"}>
        {label && (
          <label
            htmlFor={selectId}
            className="mb-2 block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="ml-1 text-red-400">*</span>}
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
            <span className="pointer-events-none ml-3 shrink-0 text-muted-foreground">
              {leftIcon}
            </span>
          )}

          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={helperId}
            onChange={(event) => {
              setHasValue(Boolean(event.target.value));
              props.onChange?.(event);
            }}
            className={`
              min-w-0 w-full appearance-none rounded-lg
              border-0 bg-transparent pr-10
              outline-none disabled:cursor-not-allowed
              ${sizeStyles[selectSize]}
              ${hasValue ? "text-foreground" : "text-muted-foreground"}
              ${leftIcon ? "pl-2" : ""}
              ${className}
            `}
            {...props}
          >
            <option value="" disabled>
              {placeholder}
            </option>

            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="bg-surface text-foreground"
              >
                {option.label}
              </option>
            ))}
          </select>

          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 text-muted-foreground"
          />
        </div>

        {error ? (
          <p
            id={`${selectId}-error`}
            className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
          >
            <AlertCircle size={13} />
            {error}
          </p>
        ) : description ? (
          <p
            id={`${selectId}-description`}
            className="mt-1.5 text-xs text-muted-foreground"
          >
            {description}
          </p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
