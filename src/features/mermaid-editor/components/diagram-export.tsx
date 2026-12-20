
"use client";

import { useState } from "react";
import {
  Download,
  Image as ImageIcon,
  FileCode2,
  FileImage,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type ExportFormat = "svg" | "png" | "mmd";

interface DiagramExportProps {
  code: string;
  svg?: string;
  fileName?: string;
  disabled?: boolean;
  className?: string;
}

export default function DiagramExport({
  code,
  svg,
  fileName = "mermaid-diagram",
  disabled = false,
  className = "",
}: DiagramExportProps) {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const downloadBlob = (blob: Blob, extension: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${fileName}.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const exportSource = () => {
    downloadBlob(
      new Blob([code], {
        type: "text/plain;charset=utf-8",
      }),
      "mmd"
    );
  };

  const exportSvg = () => {
    if (!svg) {
      throw new Error("No rendered diagram available. Render the diagram first.");
    }

    const svgBlob = new Blob([svg], {
      type: "image/svg+xml;charset=utf-8",
    });

    downloadBlob(svgBlob, "svg");
  };

  const exportPng = async () => {
    if (!svg) {
      throw new Error("No rendered diagram available. Render the diagram first.");
    }

    const svgBlob = new Blob([svg], {
      type: "image/svg+xml;charset=utf-8",
    });

    const svgUrl = URL.createObjectURL(svgBlob);
    const image = new Image();

    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(new Error("Unable to load the diagram for PNG export."));

        image.src = svgUrl;
      });

      const viewBox = svg.match(
        /viewBox=["']([^"']+)["']/
      )?.[1];

      const dimensions = viewBox
        ? viewBox.split(/\s+/).map(Number)
        : [];

      const width = Math.max(
        1,
        Math.ceil(dimensions[2] || image.naturalWidth || 1200)
      );

      const height = Math.max(
        1,
        Math.ceil(dimensions[3] || image.naturalHeight || 800)
      );

      const scale = 2;
      const canvas = document.createElement("canvas");

      canvas.width = width * scale;
      canvas.height = height * scale;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to create PNG canvas.");
      }

      context.fillStyle = "#0D1117";
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.scale(scale, scale);
      context.drawImage(image, 0, 0, width, height);

      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("PNG image generation failed."));
          }
        }, "image/png");
      });

      downloadBlob(pngBlob, "png");
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  };

  const handleExport = async (format: ExportFormat) => {
    if (disabled || exporting) return;

    setExporting(format);
    setMessage(null);
    setError(null);

    try {
      if (format === "mmd") {
        exportSource();
      } else if (format === "svg") {
        exportSvg();
      } else {
        await exportPng();
      }

      setMessage(
        `${format.toUpperCase()} export completed successfully.`
      );
    } catch (exportError) {
      setError(
        exportError instanceof Error
          ? exportError.message
          : "Something went wrong during export."
      );
    } finally {
      setExporting(null);
    }
  };

  const exportOptions = [
    {
      format: "png" as const,
      title: "PNG Image",
      description: "High-resolution diagram image.",
      icon: ImageIcon,
    },
    {
      format: "svg" as const,
      title: "SVG Vector",
      description: "Scalable vector diagram.",
      icon: FileImage,
    },
    {
      format: "mmd" as const,
      title: "Mermaid Source",
      description: "Editable Mermaid source code.",
      icon: FileCode2,
    },
  ];

  return (
    <section
      className={`rounded-xl border border-border bg-surface ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-privacy/10 text-privacy">
          <Download size={18} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#E6EDF3]">
            Export Diagram
          </h2>
          <p className="mt-0.5 text-xs text-[#8B949E]">
            Download your diagram in your preferred format.
          </p>
        </div>
      </div>

      <div className="space-y-3 p-5">
        {exportOptions.map((option) => {
          const Icon = option.icon;
          const isLoading = exporting === option.format;

          const requiresSvg = option.format !== "mmd";

          return (
            <div
              key={option.format}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-canvas p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-[#8B949E]">
                  <Icon size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#E6EDF3]">
                    {option.title}
                  </p>

                  <p className="mt-1 text-xs text-[#8B949E]">
                    {option.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleExport(option.format)}
                disabled={
                  disabled ||
                  !!exporting ||
                  !code.trim() ||
                  (requiresSvg && !svg)
                }
                className="flex shrink-0 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-[#E6EDF3] transition hover:border-primary hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}

                Export
              </button>
            </div>
          );
        })}

        {message && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-privacy/20 bg-privacy/10 px-3 py-2 text-xs text-privacy"
          >
            <CheckCircle2 size={15} />
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400"
          >
            <AlertCircle size={15} />
            {error}
          </div>
        )}
      </div>
    </section>
  );
}
