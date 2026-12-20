
import {
  forwardRef,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircle } from "lucide-react";

export type TextareaVariant = "default" | "filled";
export type TextareaSize = "sm" | "md" | "lg";

interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  description?: string;
  error?: string;
  variant?: TextareaVariant;
  textareaSize?: TextareaSize;
  fullWidth?: boolean;
  showCount?: boolean;
  maxLength?: number;
}

const sizeStyles: Record<TextareaSize, string> = {
  sm: "min-h-20 p-3 text-xs",
  md: "min-h-30 p-3.5 text-sm",
  lg: "min-h-45 p-4 text-base",
};

const variantStyles: Record<TextareaVariant, string> = {
  default: "bg-canvas",
  filled: "bg-secondary",
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      description,
      error,
      variant = "default",
      textareaSize = "md",
      fullWidth = true,
      showCount = false,
      maxLength,
      className = "",
      id,
      disabled,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const textareaId =
      id ??
      (label
        ? `textarea-${label.toLowerCase().replace(/\s+/g, "-")}`
        : undefined);

    const currentLength = String(value ?? defaultValue ?? "").length;

    return (
      <div className={fullWidth ? "w-full" : "w-fit"}>
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-2 block text-sm font-medium text-foreground"
          >
            {label}
            {props.required && (
              <span className="ml-1 text-red-400">*</span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${textareaId}-error`
              : description
                ? `${textareaId}-description`
                : undefined
          }
          className={`
            block w-full resize-y rounded-lg border
            font-normal leading-6 text-foreground
            outline-none transition-all duration-200
            placeholder:text-[#6E7681]
            disabled:cursor-not-allowed disabled:opacity-50
            ${sizeStyles[textareaSize]}
            ${variantStyles[variant]}
            ${
              error
                ? "border-red-500 focus:border-red-500"
                : "border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
            }
            ${className}
          `}
          {...props}
        />

        <div className="mt-1.5 flex items-start justify-between gap-3">
          <div>
            {error ? (
              <p
                id={`${textareaId}-error`}
                className="flex items-center gap-1.5 text-xs text-red-400"
              >
                <AlertCircle size={13} />
                {error}
              </p>
            ) : description ? (
              <p
                id={`${textareaId}-description`}
                className="text-xs leading-5 text-muted-foreground"
              >
                {description}
              </p>
            ) : null}
          </div>

          {showCount && (
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {currentLength}
              {maxLength !== undefined ? ` / ${maxLength}` : ""}
            </span>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
