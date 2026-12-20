
"use client";

import { createElement, useEffect, useState } from "react";
import {
  FileText,
  FileArchive,
  FileCode,
  File as FileIcon,
  Image as ImageIcon,
  FileWarning,
  Loader2,
  Eye,
} from "lucide-react";

interface FilePreviewProps {
  file: File;
  maxTextLength?: number;
  className?: string;
}

type PreviewType = "image" | "text" | "pdf" | "unsupported";

function getPreviewType(file: File): PreviewType {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (file.type.startsWith("image/")) {
    return "image";
  }

  if (
    file.type === "application/pdf" ||
    extension === "pdf"
  ) {
    return "pdf";
  }

  if (
    ["md", "markdown", "txt"].includes(extension ?? "") ||
    file.type.startsWith("text/")
  ) {
    return "text";
  }

  return "unsupported";
}

function getFileIcon(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (file.type.startsWith("image/")) return ImageIcon;

  switch (extension) {
    case "zip":
    case "rar":
      return FileArchive;

    case "md":
    case "markdown":
    case "txt":
    case "docx":
    case "pdf":
      return FileText;

    case "html":
    case "json":
    case "js":
    case "ts":
    case "tsx":
    case "css":
      return FileCode;

    default:
      return FileIcon;
  }
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

export default function FilePreview({
  file,
  maxTextLength = 5000,
  className = "",
}: FilePreviewProps) {
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [readError, setReadError] = useState("");

  const previewType = getPreviewType(file);
  const fileIcon = getFileIcon(file);

  useEffect(() => {
    if (previewType !== "text") {
      return;
    }

    let cancelled = false;

    const readFile = async () => {
      setLoading(true);
      setReadError("");

      try {
        const content = await file.text();

        if (!cancelled) {
          setTextContent(
            content.slice(0, maxTextLength)
          );
        }
      } catch {
        if (!cancelled) {
          setReadError("Unable to read this file.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void readFile();

    return () => {
      cancelled = true;
    };
  }, [file, previewType, maxTextLength]);

  return (
    <div
      className={`
        w-full overflow-hidden rounded-xl
        border border-border bg-surface
        ${className}
      `}
    >
      {/* File Header */}
      <div className="flex items-center gap-3 border-b border-border p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {createElement(fileIcon, { size: 20 })}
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
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Eye size={14} />
          Preview
        </div>
      </div>

      {/* Image Preview */}
      {previewType === "image" && (
        <ImageFilePreview file={file} />
      )}

      {/* Text Preview */}
      {previewType === "text" && (
        <div className="max-h-96 overflow-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 size={17} className="animate-spin" />
              Reading file...
            </div>
          ) : readError ? (
            <p className="text-sm text-red-400">
              {readError}
            </p>
          ) : (
            <>
              <pre className="whitespace-pre-wrap wrap-break-word font-mono text-xs leading-6 text-[#C9D1D9]">
                {textContent || "This file is empty."}
              </pre>

              {file.size > new Blob([textContent]).size && (
                <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                  Preview limited to {maxTextLength} characters.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* PDF Preview */}
      {previewType === "pdf" && (
        <PdfFilePreview file={file} />
      )}

      {/* Unsupported File */}
      {previewType === "unsupported" && (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <FileWarning
            size={36}
            className="mb-3 text-muted-foreground"
          />

          <p className="text-sm font-medium text-foreground">
            Preview not available
          </p>

          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            This file format cannot be previewed directly.
            You can still use it with supported processing tools.
          </p>
        </div>
      )}
    </div>
  );
}

function ImageFilePreview({ file }: { file: File }) {
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const timeout = window.setTimeout(() => setImageUrl(url), 0);

    return () => {
      window.clearTimeout(timeout);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!imageUrl) {
    return (
      <div className="flex justify-center py-10">
        <Loader2
          size={20}
          className="animate-spin text-muted-foreground"
        />
      </div>
    );
  }

  return (
    <div className="flex max-h-96 items-center justify-center overflow-auto bg-canvas p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={`Preview of ${file.name}`}
        className="max-h-80 max-w-full rounded-lg object-contain"
      />
    </div>
  );
}

function PdfFilePreview({ file }: { file: File }) {
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const timeout = window.setTimeout(() => setPdfUrl(url), 0);

    return () => {
      window.clearTimeout(timeout);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!pdfUrl) {
    return (
      <div className="flex justify-center py-10">
        <Loader2
          size={20}
          className="animate-spin text-muted-foreground"
        />
      </div>
    );
  }

  return (
    <iframe
      src={pdfUrl}
      title={`PDF preview of ${file.name}`}
      className="h-125 w-full bg-white"
    />
  );
}
