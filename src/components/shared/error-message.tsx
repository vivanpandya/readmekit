import type { ReactNode } from "react";

import { AlertCircle, AlertTriangle, XCircle, RefreshCw } from "lucide-react";

import ActionButton from "@/components/shared/action-button";

export type ErrorType = "error" | "warning" | "info";

interface ErrorMessageProps {
  title?: string;
  message?: string;
  type?: ErrorType;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  children?: ReactNode;
  className?: string;
}

const errorStyles: Record<
  ErrorType,
  {
    container: string;
    icon: string;
    title: string;
    Icon: typeof AlertCircle;
  }
> = {
  error: {
    container: "border-destructive/25 bg-destructive/[0.06]",
    icon: "text-destructive",
    title: "text-destructive",
    Icon: XCircle,
  },
  warning: {
    container: "border-[#D29922]/25 bg-[#D29922]/[0.06]",
    icon: "text-[#D29922]",
    title: "text-[#D29922]",
    Icon: AlertTriangle,
  },
  info: {
    container: "border-primary/25 bg-primary/[0.06]",
    icon: "text-primary-hover",
    title: "text-primary-hover",
    Icon: AlertCircle,
  },
};

export default function ErrorMessage({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  type = "error",
  onRetry,
  retryLabel = "Try Again",
  onDismiss,
  children,
  className = "",
}: ErrorMessageProps) {
  const styles = errorStyles[type];
  const Icon = styles.Icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`
        flex w-full items-start gap-3
        rounded-xl border p-4
        ${styles.container}
        ${className}
      `}
    >
      {/* Error Icon */}
      <div className={`mt-0.5 shrink-0 ${styles.icon}`}>
        <Icon size={19} strokeWidth={1.8} />
      </div>

      {/* Error Content */}
      <div className="min-w-0 flex-1">
        <h3 className={`text-sm font-semibold ${styles.title}`}>{title}</h3>

        <p className="mt-1 wrap-break-word text-xs leading-5 text-muted-foreground">{message}</p>

        {children && <div className="mt-3 text-xs leading-5 text-[#C9D1D9]">{children}</div>}

        {/* Retry Action */}
        {onRetry && (
          <div className="mt-4">
            <ActionButton
              variant="secondary"
              size="sm"
              onClick={onRetry}
              leftIcon={<RefreshCw size={13} />}
            >
              {retryLabel}
            </ActionButton>
          </div>
        )}
      </div>

      {/* Dismiss Button */}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <span className="text-lg leading-none">×</span>
        </button>
      )}
    </div>
  );
}
