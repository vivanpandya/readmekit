
"use client";

import { useCallback, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  Upload,
  X,
  FileCheck,
  AlertCircle,
} from "lucide-react";

export interface FileUploadProps {
  accept?: string;
  maxFileSizeMB?: number;
  label?: string;
  description?: string;
  disabled?: boolean;
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  className?: string;
}

export function FileUpload({
  accept = ".md,.txt",
  maxFileSizeMB = 20,
  label = "Upload your file",
  description = "Drag and drop your file here, or browse",
  disabled = false,
  onFileSelect,
  onFileRemove,
  className = "",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): boolean => {
      const acceptedTypes = accept
        .split(",")
        .map((type) => type.trim().toLowerCase())
        .filter(Boolean);

      const fileName = file.name.toLowerCase();

      const isAccepted =
        acceptedTypes.length === 0 ||
        acceptedTypes.some((type) => {
          if (type.startsWith(".")) {
            return fileName.endsWith(type);
          }

          if (type.endsWith("/*")) {
            return file.type.startsWith(type.slice(0, -1));
          }

          return file.type === type;
        });

      if (!isAccepted) {
        setError(`Unsupported file type. Accepted: ${accept}`);
        return false;
      }

      const maxSize = maxFileSizeMB * 1024 * 1024;

      if (file.size > maxSize) {
        setError(`File size must be less than ${maxFileSizeMB} MB.`);
        return false;
      }

      setError(null);
      return true;
    },
    [accept, maxFileSizeMB]
  );

  const handleFile = useCallback(
    (file: File) => {
      if (disabled) return;

      if (!validateFile(file)) return;

      setSelectedFile(file);
      onFileSelect(file);
    },
    [disabled, validateFile, onFileSelect]
  );

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      handleFile(file);
    }

    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const file = event.dataTransfer.files?.[0];

    if (file) {
      handleFile(file);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setError(null);
    onFileRemove?.();

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className={`w-full space-y-3 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
      />

      {!selectedFile ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => {
            if (!disabled) inputRef.current?.click();
          }}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          onKeyDown={(event) => {
            if (
              !disabled &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`
            flex min-h-52 flex-col items-center justify-center
            rounded-xl border-2 border-dashed p-8 text-center
            transition-all
            ${
              isDragging
                ? "border-primary bg-primary/10"
                : "border-border bg-surface hover:border-primary"
            }
            ${
              disabled
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer"
            }
          `}
        >
          <div className="mb-4 rounded-full bg-primary/10 p-4">
            <Upload className="h-7 w-7 text-primary" />
          </div>

          <h3 className="text-base font-semibold text-[#E6EDF3]">
            {label}
          </h3>

          <p className="mt-2 text-sm text-[#8B949E]">
            {description}
          </p>

          <p className="mt-3 text-xs text-[#8B949E]">
            Maximum file size: {maxFileSizeMB} MB
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <FileCheck className="h-6 w-6 text-primary" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#E6EDF3]">
                {selectedFile.name}
              </p>

              <p className="mt-1 text-xs text-[#8B949E]">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            aria-label="Remove selected file"
            className="ml-3 rounded-lg p-2 text-[#8B949E] transition hover:bg-red-500/10 hover:text-red-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}

export default FileUpload;
