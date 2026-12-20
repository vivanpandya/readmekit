
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { Loader2 } from "lucide-react";

export type ActionButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ActionButtonSize =
  | "sm"
  | "md"
  | "lg";

interface ActionButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionButtonVariant;
  size?: ActionButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ActionButtonVariant, string> = {
  primary:
    "border border-primary bg-primary text-white hover:bg-[#1F6FEB] hover:border-[#1F6FEB]",

  secondary:
    "border border-border bg-surface text-foreground hover:bg-secondary hover:border-[#8B949E]",

  outline:
    "border border-border bg-transparent text-[#C9D1D9] hover:bg-surface hover:border-[#8B949E]",

  ghost:
    "border border-transparent bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",

  danger:
    "border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20",
};

const sizeStyles: Record<ActionButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-xs",
  md: "h-10 gap-2 rounded-lg px-4 text-sm",
  lg: "h-12 gap-2.5 rounded-lg px-6 text-sm",
};

export default function ActionButton({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled = false,
  children,
  className = "",
  type = "button",
  ...props
}: ActionButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={`
        inline-flex shrink-0 items-center justify-center
        font-medium whitespace-nowrap
        transition-all duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        focus-visible:ring-offset-2
        focus-visible:ring-offset-canvas
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? "w-full" : "w-fit"}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <Loader2
          size={16}
          className="animate-spin"
          aria-hidden="true"
        />
      ) : (
        leftIcon
      )}

      <span>{children}</span>

      {!loading && rightIcon}
    </button>
  );
}
