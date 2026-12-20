
"use client";

import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  RefreshCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type PreviewView = "preview" | "source";

interface PreviewToolbarProps {
  title?: string;
  view?: PreviewView;
  onViewChange?: (view: PreviewView) => void;

  onCopy?: () => void;
  onDownload?: () => void;
  onRefresh?: () => void;

  onZoomIn?: () => void;
  onZoomOut?: () => void;

  copied?: boolean;
  disabled?: boolean;
  showViewToggle?: boolean;
  showZoom?: boolean;
  showRefresh?: boolean;
  showDownload?: boolean;
  className?: string;
}

export default function PreviewToolbar({
  title = "Preview",
  view = "preview",
  onViewChange,
  onCopy,
  onDownload,
  onRefresh,
  onZoomIn,
  onZoomOut,
  copied = false,
  disabled = false,
  showViewToggle = true,
  showZoom = true,
  showRefresh = true,
  showDownload = true,
  className = "",
}: PreviewToolbarProps) {
  const buttonClass =
    "flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div
      className={`flex min-h-11 flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-3 py-1.5 sm:px-4 ${className}`}
      role="toolbar"
      aria-label={`${title} controls`}
    >
      {/* Left: Title and View Toggle */}
      <div className="flex min-w-0 items-center gap-3">

        <div className="flex shrink-0 items-center gap-2">
          <Eye size={14} className="text-primary" />

          <span className="text-xs font-semibold text-foreground">
            {title}
          </span>
        </div>

        {showViewToggle && onViewChange && (
          <div className="flex items-center rounded-md border border-border bg-canvas p-0.5">

            <button
              type="button"
              onClick={() => onViewChange("preview")}
              disabled={disabled}
              aria-pressed={view === "preview"}
              className={`flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-medium transition-colors disabled:opacity-40 ${
                view === "preview"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-[#C9D1D9]"
              }`}
            >
              <Eye size={12} />
              Preview
            </button>

            <button
              type="button"
              onClick={() => onViewChange("source")}
              disabled={disabled}
              aria-pressed={view === "source"}
              className={`flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-medium transition-colors disabled:opacity-40 ${
                view === "source"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-[#C9D1D9]"
              }`}
            >
              <Code2 size={12} />
              Source
            </button>

          </div>
        )}
      </div>

      {/* Right: Preview Actions */}
      <div className="flex shrink-0 items-center gap-1">

        {showZoom && (
          <>
            <button
              type="button"
              onClick={onZoomOut}
              disabled={disabled || !onZoomOut}
              aria-label="Zoom out"
              title="Zoom out"
              className={buttonClass}
            >
              <ZoomOut size={14} />
            </button>

            <button
              type="button"
              onClick={onZoomIn}
              disabled={disabled || !onZoomIn}
              aria-label="Zoom in"
              title="Zoom in"
              className={buttonClass}
            >
              <ZoomIn size={14} />
            </button>

            <div className="mx-1 h-5 w-px bg-border" />
          </>
        )}

        {showRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={disabled || !onRefresh}
            aria-label="Refresh preview"
            title="Refresh preview"
            className={buttonClass}
          >
            <RefreshCw size={14} />
          </button>
        )}

        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            disabled={disabled}
            aria-label="Copy content"
            title="Copy content"
            className={buttonClass}
          >
            {copied ? (
              <Check size={14} className="text-privacy" />
            ) : (
              <Copy size={14} />
            )}
          </button>
        )}

        {showDownload && (
          <button
            type="button"
            onClick={onDownload}
            disabled={disabled || !onDownload}
            aria-label="Download preview"
            title="Download"
            className={buttonClass}
          >
            <Download size={14} />
          </button>
        )}

      </div>
    </div>
  );
}
