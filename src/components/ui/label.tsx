
import {
  forwardRef,
  type LabelHTMLAttributes,
  type ReactNode,
} from "react";

export type LabelSize = "sm" | "md" | "lg";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  size?: LabelSize;
  required?: boolean;
  optional?: boolean;
  description?: string;
  children: ReactNode;
}

const sizeStyles: Record<LabelSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

const Label = forwardRef<HTMLLabelElement, LabelProps>(
  (
    {
      size = "md",
      required = false,
      optional = false,
      description,
      children,
      className = "",
      ...props
    },
    ref
  ) => {
    return (
      <div className="flex flex-col gap-1.5">
        <label
          ref={ref}
          className={`
            inline-flex w-fit items-center gap-1.5
            font-medium text-foreground
            ${sizeStyles[size]}
            ${className}
          `}
          {...props}
        >
          {children}

          {required && (
            <span
              className="text-red-400"
              aria-label="Required"
            >
              *
            </span>
          )}

          {optional && !required && (
            <span className="text-xs font-normal text-muted-foreground">
              (Optional)
            </span>
          )}
        </label>

        {description && (
          <p className="text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    );
  }
);

Label.displayName = "Label";

export default Label;
