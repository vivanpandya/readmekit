"use client";

import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { FileText, UploadCloud, X, CheckCircle2, AlertCircle } from "lucide-react";

export interface DocxUploadProps {
  file: File | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  disabled?: boolean;
  maxSizeMB?: number;
  className?: string;
}

export default function DocxUpload({
  file,
  onFileSelect,
  onFileRemove,
  disabled = false,
  maxSizeMB = 20,
  className = "",
}: DocxUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (selectedFile: File): boolean => {
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();

    if (extension !== "docx") {
      setError("Please select a valid .docx Word document.");
      return false;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      return false;
    }

    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be less than ${maxSizeMB} MB.`);
      return false;
    }

    setError(null);
    return true;
  };

  const handleFile = (selectedFile?: File) => {
    if (!selectedFile || disabled) return;

    if (validateFile(selectedFile)) {
      onFileSelect(selectedFile);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    const droppedFile = event.dataTransfer.files?.[0];
    handleFile(droppedFile);
  };

  const handleRemove = () => {
    setError(null);
    onFileRemove();

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <section className={`w-full ${className}`}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
          isDragging
            ? "border-primary bg-primary/10"
            : "border-border bg-surface hover:border-[#8B949E]"
        } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
        onClick={() => {
          if (!disabled && !file) {
            inputRef.current?.click();
          }
        }}
        onKeyDown={(event) => {
          if (!disabled && !file && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={disabled || file ? -1 : 0}
        aria-label="Upload a DOCX file"
        aria-disabled={disabled || !!file}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleInputChange}
          disabled={disabled || !!file}
          className="hidden"
          aria-label="Choose DOCX file"
        />

        {file ? (
          <div className="mx-auto flex max-w-md items-center gap-4 rounded-lg border border-border bg-canvas p-4 text-left">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText size={24} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-[#E6EDF3]">{file.name}</p>
                <CheckCircle2 size={15} className="shrink-0 text-privacy" />
              </div>

              <p className="mt-1 text-xs text-[#8B949E]">
                {formatFileSize(file.size)} · DOCX Document
              </p>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleRemove();
              }}
              disabled={disabled}
              aria-label="Remove selected file"
              className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UploadCloud size={28} />
            </div>

            <h3 className="text-base font-semibold text-[#E6EDF3]">Drop your Word document here</h3>

            <p className="mt-2 text-sm text-[#8B949E]">
              or <span className="font-medium text-primary">browse files</span> from your computer
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-md border border-border bg-canvas px-2.5 py-1 text-xs text-[#8B949E]">
                .DOCX only
              </span>

              <span className="rounded-md border border-border bg-canvas px-2.5 py-1 text-xs text-[#8B949E]">
                Max {maxSizeMB} MB
              </span>
            </div>
          </>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400"
        >
          <AlertCircle size={16} className="shrink-0" />
          {error}
        </div>
      )}

      <p className="mt-3 text-center text-xs text-[#8B949E]">
        <span className="text-privacy">●</span> Your document stays in your browser. No server
        upload.
      </p>
    </section>
  );
}
