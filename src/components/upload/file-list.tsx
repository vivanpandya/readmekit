
"use client";

import FileInfo, {
  type FileStatus,
} from "@/components/upload/file-info";

interface FileListProps {
  files: File[];
  onRemove?: (index: number) => void;
  getStatus?: (file: File, index: number) => FileStatus;
  emptyMessage?: string;
  showRemove?: boolean;
  className?: string;
}

export default function FileList({
  files,
  onRemove,
  getStatus,
  emptyMessage = "No files selected yet.",
  showRemove = true,
  className = "",
}: FileListProps) {
  if (files.length === 0) {
    return (
      <div
        className={`
          rounded-xl border border-dashed border-border
          bg-surface px-5 py-10 text-center
          ${className}
        `}
      >
        <p className="text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          Uploaded Files
        </h3>

        <span className="rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">
          {files.length} {files.length === 1 ? "file" : "files"}
        </span>
      </div>

      <div className="space-y-2">
        {files.map((file, index) => (
          <FileInfo
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            file={file}
            status={getStatus?.(file, index) ?? "idle"}
            showRemove={showRemove}
            onRemove={
              onRemove ? () => onRemove(index) : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
