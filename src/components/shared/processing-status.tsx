
"use client";

import {
  Check,
  Circle,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";

export type ProcessingStepStatus =
  | "pending"
  | "processing"
  | "completed"
  | "error";

export interface ProcessingStep {
  id: string;
  label: string;
  status: ProcessingStepStatus;
}

interface ProcessingStatusProps {
  title?: string;
  description?: string;
  progress?: number;
  steps?: ProcessingStep[];
  status?: "processing" | "completed" | "error";
  showProgress?: boolean;
  showPercentage?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
  className?: string;
}

export default function ProcessingStatus({
  title = "Processing your file",
  description = "Please wait while we complete your request.",
  progress,
  steps = [],
  status = "processing",
  showProgress = true,
  showPercentage = true,
  onCancel,
  cancelLabel = "Cancel",
  className = "",
}: ProcessingStatusProps) {
  const safeProgress =
    typeof progress === "number"
      ? Math.min(100, Math.max(0, progress))
      : undefined;

  const isCompleted = status === "completed";
  const hasError = status === "error";

  return (
    <section
      className={`
        w-full rounded-xl border border-border
        bg-surface p-5 sm:p-6
        ${className}
      `}
      role="status"
      aria-live="polite"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">

        <div className="flex min-w-0 items-start gap-3">

          <div
            className={`
              flex size-10 shrink-0 items-center justify-center
              rounded-lg border
              ${
                isCompleted
                  ? "border-privacy/25 bg-privacy/10 text-privacy"
                  : hasError
                    ? "border-destructive/25 bg-destructive/10 text-destructive"
                    : "border-primary/25 bg-primary/10 text-primary-hover"
              }
            `}
          >
            {isCompleted ? (
              <Check size={19} />
            ) : hasError ? (
              <AlertCircle size={19} />
            ) : (
              <Loader2 size={19} className="animate-spin" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground">
              {title}
            </h3>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        {onCancel && status === "processing" && (
          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-[#8B949E] hover:text-foreground"
          >
            <X size={13} />
            {cancelLabel}
          </button>
        )}
      </div>

      {/* Progress Bar */}
      {showProgress && safeProgress !== undefined && (
        <div className="mt-6">

          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {isCompleted
                ? "Completed"
                : hasError
                  ? "Stopped"
                  : "Progress"}
            </span>

            {showPercentage && (
              <span className="font-mono text-xs font-semibold text-foreground">
                {Math.round(safeProgress)}%
              </span>
            )}
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label="Processing progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={safeProgress}
          >
            <div
              className={`
                h-full rounded-full transition-all duration-300
                ${
                  isCompleted
                    ? "bg-privacy"
                    : hasError
                      ? "bg-destructive"
                      : "bg-primary"
                }
              `}
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Processing Steps */}
      {steps.length > 0 && (
        <div className="mt-6 border-t border-border pt-5">

          <p className="mb-4 text-xs font-semibold text-[#C9D1D9]">
            Processing Steps
          </p>

          <div className="space-y-4">
            {steps.map((step) => (
              <div
                key={step.id}
                className="flex items-center gap-3"
              >
                <div className="flex size-5 shrink-0 items-center justify-center">

                  {step.status === "completed" ? (
                    <Check
                      size={15}
                      className="text-privacy"
                    />
                  ) : step.status === "processing" ? (
                    <Loader2
                      size={15}
                      className="animate-spin text-primary-hover"
                    />
                  ) : step.status === "error" ? (
                    <AlertCircle
                      size={15}
                      className="text-destructive"
                    />
                  ) : (
                    <Circle
                      size={13}
                      className="text-[#484F58]"
                    />
                  )}
                </div>

                <span
                  className={`
                    text-xs
                    ${
                      step.status === "completed"
                        ? "text-privacy"
                        : step.status === "processing"
                          ? "font-medium text-foreground"
                          : step.status === "error"
                            ? "text-destructive"
                            : "text-[#6E7681]"
                    }
                  `}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
