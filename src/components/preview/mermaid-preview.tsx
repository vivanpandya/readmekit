"use client";

import { useEffect, useId, useState } from "react";

import { Copy, Check, GitBranch, AlertCircle, Loader2, RefreshCw } from "lucide-react";

interface MermaidPreviewProps {
  code: string;
  className?: string;
  showHeader?: boolean;
  showCode?: boolean;
  emptyMessage?: string;
}

export default function MermaidPreview({
  code,
  className = "",
  showHeader = true,
  showCode = false,
  emptyMessage = "Add Mermaid syntax to generate your diagram.",
}: MermaidPreviewProps) {
  const generatedId = useId().replace(/:/g, "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [svg, setSvg] = useState("");
  const [copied, setCopied] = useState(false);
  const [renderKey, setRenderKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const renderDiagram = async () => {
      setError("");

      if (!code.trim()) {
        setSvg("");
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const mermaid = (await import("mermaid")).default;

        if (cancelled) return;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "dark",
          fontFamily: "Geist, sans-serif",
          themeVariables: {
            darkMode: true,
            background: "#0D1117",
            primaryColor: "#161B22",
            primaryTextColor: "#E6EDF3",
            primaryBorderColor: "#2F81F7",
            lineColor: "#8B949E",
            secondaryColor: "#161B22",
            tertiaryColor: "#0D1117",
            fontSize: "14px",
          },
        });

        const diagramId = `mermaid-${generatedId}-${renderKey}`;

        const result = await mermaid.render(diagramId, code);

        if (cancelled) return;

        setSvg(result.svg);
      } catch (err) {
        if (cancelled) return;

        const message =
          err instanceof Error ? err.message : "Unable to render this Mermaid diagram.";

        setError(message);

        setSvg("");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [code, generatedId, renderKey]);

  const handleCopy = async () => {
    if (!code.trim()) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error("Unable to copy Mermaid code:", err);
    }
  };

  const handleRefresh = () => {
    setRenderKey((previous) => previous + 1);
  };

  return (
    <section
      className={`flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-canvas ${className}`}
      aria-label="Mermaid diagram preview"
    >
      {/* Preview Header */}
      {showHeader && (
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
          <div className="flex items-center gap-2">
            <GitBranch size={15} className="text-primary" />

            <span className="text-xs font-semibold text-foreground">Diagram Preview</span>

            <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
              MERMAID
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={!code.trim() || loading}
              aria-label="Refresh diagram"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw size={14} />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={!code.trim()}
              aria-label="Copy Mermaid code"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? <Check size={14} className="text-privacy" /> : <Copy size={14} />}
            </button>
          </div>
        </div>
      )}

      {/* Diagram Canvas */}
      <div className="relative flex min-h-105 min-w-0 flex-1 items-center justify-center overflow-auto bg-canvas p-5 sm:p-8">
        {/* Loading State */}
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-canvas/80">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 size={16} className="animate-spin text-primary" />
              Rendering diagram...
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex max-w-lg flex-col items-center gap-3 text-center">
            <div className="flex size-11 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10">
              <AlertCircle size={20} className="text-destructive" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-destructive">Diagram Syntax Error</h3>

              <p className="mt-2 wrap-break-word text-xs leading-5 text-muted-foreground">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!code.trim() && !loading && (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface">
              <GitBranch size={22} className="text-[#6E7681]" />
            </div>

            <div>
              <p className="text-sm font-medium text-[#C9D1D9]">No diagram yet</p>

              <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                {emptyMessage}
              </p>
            </div>
          </div>
        )}

        {/* Rendered SVG */}
        {svg && !error && code.trim() && (
          <iframe
            title="Rendered Mermaid diagram"
            srcDoc={svg}
            sandbox=""
            className="h-100 w-full min-w-0 border-0 bg-transparent"
          />
        )}
      </div>

      {/* Optional Source Code */}
      {showCode && code.trim() && (
        <div className="border-t border-border bg-surface">
          <div className="border-b border-border px-4 py-2">
            <span className="font-mono text-[10px] text-muted-foreground">MERMAID SOURCE</span>
          </div>

          <pre className="max-h-52 overflow-auto p-4 font-mono text-xs leading-6 text-[#C9D1D9]">
            <code>{code}</code>
          </pre>
        </div>
      )}

      {/* Preview Footer */}
      <div className="flex h-9 shrink-0 items-center justify-between border-t border-border bg-surface px-4">
        <span className="text-[10px] text-muted-foreground">Powered by Mermaid</span>

        <span className="font-mono text-[10px] text-[#6E7681]">
          {code.trim() ? "SVG Preview" : "Waiting for input"}
        </span>
      </div>
    </section>
  );
}
