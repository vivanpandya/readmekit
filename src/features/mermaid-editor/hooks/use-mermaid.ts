
"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import mermaid from "mermaid";

export type MermaidStatus =
  | "idle"
  | "rendering"
  | "success"
  | "error";

export interface MermaidRenderResult {
  svg: string;
  status: MermaidStatus;
  error: string | null;
}

export interface UseMermaidOptions {
  theme?: "dark" | "default" | "forest" | "neutral";
  securityLevel?: "strict" | "loose" | "antiscript" | "sandbox";
  flowchart?: {
    curve?: "basis" | "linear" | "cardinal" | "step";
    nodeSpacing?: number;
    rankSpacing?: number;
  };
}

interface UseMermaidReturn extends MermaidRenderResult {
  renderDiagram: () => Promise<void>;
  resetDiagram: () => void;
}

const DEFAULT_OPTIONS: UseMermaidOptions = {
  theme: "dark",
  securityLevel: "strict",
  flowchart: {
    curve: "basis",
    nodeSpacing: 50,
    rankSpacing: 50,
  },
};

// Configure Mermaid once for the application.
mermaid.initialize({
  startOnLoad: false,
  theme: DEFAULT_OPTIONS.theme,
  securityLevel: DEFAULT_OPTIONS.securityLevel,
  suppressErrorRendering: true,
  flowchart: DEFAULT_OPTIONS.flowchart,
});

export function useMermaid(
  code: string,
  options: UseMermaidOptions = {}
): UseMermaidReturn {
  const generatedId = useId().replace(/:/g, "");
  const renderCount = useRef(0);

  const [svg, setSvg] = useState("");
  const [status, setStatus] = useState<MermaidStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const renderDiagram = useCallback(async () => {
    if (!code.trim()) {
      setSvg("");
      setError(null);
      setStatus("idle");
      return;
    }

    const currentRender = ++renderCount.current;

    setStatus("rendering");
    setError(null);

    try {
      const mergedOptions = {
        ...DEFAULT_OPTIONS,
        ...options,
        flowchart: {
          ...DEFAULT_OPTIONS.flowchart,
          ...options.flowchart,
        },
      };

      mermaid.initialize({
        startOnLoad: false,
        theme: mergedOptions.theme,
        securityLevel: mergedOptions.securityLevel,
        suppressErrorRendering: true,
        flowchart: mergedOptions.flowchart,
      });

      const diagramId = `mermaid-${generatedId}-${currentRender}`;

      const result = await mermaid.render(diagramId, code);

      // Ignore results from older rendering requests.
      if (currentRender !== renderCount.current) {
        return;
      }

      setSvg(result.svg);
      setStatus("success");
      setError(null);
    } catch (renderError) {
      if (currentRender !== renderCount.current) {
        return;
      }

      const errorMessage =
        renderError instanceof Error
          ? renderError.message
          : "Unable to render Mermaid diagram.";

      setSvg("");
      setError(errorMessage);
      setStatus("error");
    }
  }, [code, generatedId, options]);

  const resetDiagram = useCallback(() => {
    renderCount.current += 1;
    setSvg("");
    setError(null);
    setStatus("idle");
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void renderDiagram();
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      renderCount.current += 1;
    };
  }, [renderDiagram]);

  return {
    svg,
    status,
    error,
    renderDiagram,
    resetDiagram,
  };
}

export default useMermaid;
