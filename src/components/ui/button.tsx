
import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "default"
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "link";

export type ButtonSize =
  | "sm"
  | "md"
  | "lg"
  | "icon";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  children?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  default:
    "border border-border bg-surface text-foreground hover:bg-secondary",

  primary:
    "border border-primary bg-primary text-white hover:bg-[#1F6FEB]",

  secondary:
    "border border-border bg-secondary text-foreground hover:bg-border",

  outline:
    "border border-border bg-transparent text-[#C9D1D9] hover:border-[#8B949E] hover:bg-surface",

  ghost:
    "border border-transparent bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",

  danger:
    "border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20",

  link:
    "border border-transparent bg-transparent text-primary-hover underline-offset-4 hover:underline",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-xs",
  md: "h-10 gap-2 rounded-lg px-4 text-sm",
  lg: "h-12 gap-2.5 rounded-lg px-6 text-sm",
  icon: "size-9 rounded-lg p-0",
};

export default function Button({
  variant = "default",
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
}: ButtonProps) {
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
        ${fullWidth ? "w-full" : ""}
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

      {children && <span>{children}</span>}

      {!loading && rightIcon}
    </button>
  );
}
