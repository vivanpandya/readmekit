
"use client";

import {
  FileText,
  FileArchive,
  FileCode,
  File,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

export type FileStatus =
  | "idle"
  | "uploading"
  | "success"
  | "error";

interface FileInfoProps {
  file: File;
  status?: FileStatus;
  progress?: number;
  error?: string;
  onRemove?: () => void;
  showRemove?: boolean;
  className?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  const size = bytes / Math.pow(1024, index);

  return `${size.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

function getFileIcon(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "zip":
    case "rar":
      return <FileArchive size={21} />;

    case "md":
    case "markdown":
    case "txt":
    case "docx":
      return <FileText size={21} />;

    case "html":
    case "json":
    case "js":
    case "ts":
    case "tsx":
    case "css":
      return <FileCode size={21} />;

    default:
      return <File size={21} />;
  }
}

export default function FileInfo({
  file,
  status = "idle",
  progress = 0,
  error,
  onRemove,
  showRemove = true,
  className = "",
}: FileInfoProps) {
  const fileIcon = getFileIcon(file.name);

  const safeProgress = Math.min(100, Math.max(0, progress));

  return (
    <div
      className={`
        w-full rounded-lg border border-border
        bg-surface p-4
        ${className}
      `}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {fileIcon}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-medium text-foreground"
            title={file.name}
          >
            {file.name}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {formatFileSize(file.size)}
            {" · "}
            {file.type || "Unknown file type"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {status === "idle" && (
            <span className="text-xs text-muted-foreground">
              Ready
            </span>
          )}

          {status === "uploading" && (
            <Loader2
              size={18}
              className="animate-spin text-primary"
            />
          )}

          {status === "success" && (
            <CheckCircle2
              size={19}
              className="text-privacy"
            />
          )}

          {status === "error" && (
            <AlertCircle
              size={19}
              className="text-red-400"
            />
          )}

          {showRemove && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${file.name}`}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      {status === "uploading" && (
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
            <span>Processing file...</span>
            <span>{Math.round(safeProgress)}%</span>
          </div>

          <div
            role="progressbar"
            aria-label="File processing progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(safeProgress)}
            className="h-1.5 overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        </div>
      )}

      {status === "error" && error && (
        <p className="mt-3 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle size={14} />
          {error}
        </p>
      )}

      {status === "success" && (
        <p className="mt-3 text-xs text-privacy">
          File processed successfully.
        </p>
      )}
    </div>
  );
}
