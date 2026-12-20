
"use client";

import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  UploadCloud,
} from "lucide-react";

export type UploadProgressStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "completed"
  | "error"
  | "cancelled";

interface UploadProgressProps {
  fileName?: string;
  progress: number;
  status: UploadProgressStatus;
  message?: string;
  error?: string;
  onCancel?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  showPercentage?: boolean;
  className?: string;
}

const statusConfig = {
  idle: {
    label: "Waiting to start",
    color: "text-muted-foreground",
    bar: "bg-[#8B949E]",
  },
  uploading: {
    label: "Uploading file",
    color: "text-primary",
    bar: "bg-primary",
  },
  processing: {
    label: "Processing file",
    color: "text-primary",
    bar: "bg-primary",
  },
  completed: {
    label: "Completed successfully",
    color: "text-privacy",
    bar: "bg-privacy",
  },
  error: {
    label: "Something went wrong",
    color: "text-red-400",
    bar: "bg-red-500",
  },
  cancelled: {
    label: "Operation cancelled",
    color: "text-muted-foreground",
    bar: "bg-[#8B949E]",
  },
};

export default function UploadProgress({
  fileName,
  progress,
  status,
  message,
  error,
  onCancel,
  onRetry,
  onDismiss,
  showPercentage = true,
  className = "",
}: UploadProgressProps) {
  const safeProgress = Math.min(
    100,
    Math.max(0, progress)
  );

  const config = statusConfig[status];

  const isActive =
    status === "uploading" || status === "processing";

  return (
    <div
      className={`
        w-full rounded-xl border border-border
        bg-surface p-4
        ${className}
      `}
      aria-live="polite"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {status === "completed" ? (
            <CheckCircle2 size={21} />
          ) : status === "error" ? (
            <AlertCircle size={21} />
          ) : status === "uploading" ||
            status === "processing" ? (
            <Loader2 size={21} className="animate-spin" />
          ) : (
            <UploadCloud size={21} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-medium text-foreground"
            title={fileName}
          >
            {fileName || "File processing"}
          </p>

          <p className={`mt-1 text-xs ${config.color}`}>
            {message || config.label}
          </p>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss progress"
            className="rounded-md p-1 text-muted-foreground hover:bg-border hover:text-foreground"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {status === "completed"
              ? "Finished"
              : status === "error"
                ? "Failed"
                : status === "cancelled"
                  ? "Stopped"
                  : "Progress"}
          </span>

          {showPercentage && (
            <span className="text-xs font-medium tabular-nums text-foreground">
              {Math.round(safeProgress)}%
            </span>
          )}
        </div>

        <div
          role="progressbar"
          aria-label="File processing progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(safeProgress)}
          className="h-2 w-full overflow-hidden rounded-full bg-border"
        >
          <div
            className={`
              h-full rounded-full transition-all duration-300 ease-out
              ${config.bar}
            `}
            style={{ width: `${safeProgress}%` }}
          />
        </div>
      </div>

      {/* Error Message */}
      {status === "error" && error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-500/10 p-3 text-xs text-red-400">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Actions */}
      {(isActive || status === "error") && (
        <div className="mt-4 flex justify-end gap-2">
          {isActive && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-[#C9D1D9] hover:bg-border"
            >
              Cancel
            </button>
          )}

          {status === "error" && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
            >
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
