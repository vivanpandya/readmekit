
import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: "default" | "outlined" | "interactive";
}

interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({
  children,
  variant = "default",
  className = "",
  ...props
}: CardProps) {
  const variants = {
    default:
      "border border-border bg-surface",

    outlined:
      "border border-border bg-transparent",

    interactive:
      "border border-border bg-surface transition-all duration-200 hover:border-primary/50 hover:bg-[#1C2129]",
  };

  return (
    <div
      className={`
        min-w-0 overflow-hidden rounded-xl
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = "",
  ...props
}: CardSectionProps) {
  return (
    <div
      className={`flex flex-col gap-1.5 p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = "",
  ...props
}: CardSectionProps) {
  return (
    <h3
      className={`text-base font-semibold tracking-tight text-foreground ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className = "",
  ...props
}: CardSectionProps) {
  return (
    <p
      className={`text-sm leading-6 text-muted-foreground ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({
  children,
  className = "",
  ...props
}: CardSectionProps) {
  return (
    <div
      className={`px-5 pb-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className = "",
  ...props
}: CardSectionProps) {
  return (
    <div
      className={`flex items-center gap-3 border-t border-border px-5 py-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
