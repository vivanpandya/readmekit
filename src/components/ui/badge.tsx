
import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

export type BadgeSize = "sm" | "md" | "lg";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "border-border bg-surface text-muted-foreground",

  primary:
    "border-primary/25 bg-primary/10 text-primary-hover",

  success:
    "border-privacy/25 bg-privacy/10 text-privacy",

  warning:
    "border-[#D29922]/25 bg-[#D29922]/10 text-[#D29922]",

  danger:
    "border-destructive/25 bg-destructive/10 text-destructive",

  info:
    "border-primary-hover/25 bg-primary-hover/10 text-primary-hover",

  outline:
    "border-border bg-transparent text-[#C9D1D9]",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "min-h-5 gap-1 px-1.5 text-[10px]",
  md: "min-h-6 gap-1.5 px-2 text-[11px]",
  lg: "min-h-7 gap-1.5 px-2.5 text-xs",
};

const dotStyles: Record<BadgeVariant, string> = {
  default: "bg-[#8B949E]",
  primary: "bg-primary-hover",
  success: "bg-privacy",
  warning: "bg-[#D29922]",
  danger: "bg-destructive",
  info: "bg-primary-hover",
  outline: "bg-[#C9D1D9]",
};

export default function Badge({
  variant = "default",
  size = "md",
  dot = false,
  icon,
  children,
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex w-fit shrink-0 items-center
        rounded-md border font-medium
        whitespace-nowrap
        transition-colors
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`size-1.5 shrink-0 rounded-full ${dotStyles[variant]}`}
        />
      )}

      {icon && (
        <span className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      )}

      {children}
    </span>
  );
}
