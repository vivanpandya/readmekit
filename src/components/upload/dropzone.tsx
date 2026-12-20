"use client";

import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { UploadCloud, AlertCircle } from "lucide-react";

export interface DropzoneFile {
  file: File;
  id: string;
}

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  description?: string;
  className?: string;
}

export default function Dropzone({
  onFilesSelected,
  accept = ".md,.markdown,.docx,.txt,.zip",
  multiple = true,
  maxFiles = 5,
  maxSize = 10,
  disabled = false,
  label = "Drop your files here",
  description = "or click to browse files from your device",
  className = "",
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const validateFiles = (files: File[]) => {
    setError("");

    const selectedFiles = multiple ? files : files.slice(0, 1);

    if (selectedFiles.length === 0) {
      return;
    }

    if (selectedFiles.length > maxFiles) {
      setError(`You can upload a maximum of ${maxFiles} files.`);
      return;
    }

    const maxBytes = maxSize * 1024 * 1024;

    if (!Number.isFinite(maxBytes) || maxBytes <= 0) {
      setError("The configured file-size limit is invalid.");
      return;
    }

    const emptyFile = selectedFiles.find((file) => file.size === 0);

    if (emptyFile) {
      setError(`${emptyFile.name || "The selected file"} is empty.`);
      return;
    }

    const acceptedTypes = accept
      .split(",")
      .map((type) => type.trim().toLowerCase())
      .filter(Boolean);

    const unsupportedFile = selectedFiles.find((file) => {
      const name = file.name.toLowerCase();
      const mimeType = file.type.toLowerCase();

      return !acceptedTypes.some((type) => {
        if (type.startsWith(".")) return name.endsWith(type);
        if (type.endsWith("/*")) {
          return mimeType.startsWith(type.slice(0, -1));
        }

        return mimeType === type;
      });
    });

    if (unsupportedFile) {
      setError(`${unsupportedFile.name} is not an accepted file type.`);
      return;
    }

    const oversizedFile = selectedFiles.find((file) => file.size > maxBytes);

    if (oversizedFile) {
      setError(`${oversizedFile.name} exceeds the ${maxSize} MB size limit.`);
      return;
    }

    if (selectedFiles.length > 0) {
      onFilesSelected(selectedFiles);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    validateFiles(files);

    // Allows selecting the same file again.
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (event.currentTarget === event.target) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const files = Array.from(event.dataTransfer.files);
    validateFiles(files);
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload files"
        aria-disabled={disabled}
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onKeyDown={(event) => {
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          flex min-h-64 cursor-pointer flex-col
          items-center justify-center rounded-xl border-2
          border-dashed p-8 text-center transition-all duration-200
          ${
            isDragging
              ? "border-primary bg-primary/10"
              : "border-border bg-surface hover:border-primary/60 hover:bg-[#1C2128]"
          }
          ${disabled ? "cursor-not-allowed opacity-50" : ""}
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-primary
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleInputChange}
          className="hidden"
        />

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UploadCloud size={28} />
        </div>

        <h3 className="text-base font-semibold text-foreground">
          {isDragging ? "Drop your files here" : label}
        </h3>

        <p className="mt-2 text-sm text-muted-foreground">{description}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
            DOCX
          </span>
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
            Markdown
          </span>
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
            TXT
          </span>
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
            ZIP
          </span>
        </div>

        <p className="mt-4 text-xs text-[#6E7681]">
          Maximum {maxFiles} files · {maxSize} MB per file
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-red-400">
          <AlertCircle size={16} />
          {error}
        </p>
      )}
    </div>
  );
}
