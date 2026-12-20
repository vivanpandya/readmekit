
"use client";

import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import {
  Code2,
  Copy,
  Check,
  RotateCcw,
  Maximize2,
  Minimize2,
} from "lucide-react";

interface DiagramEditorProps {
  value: string;
  onChange: (value: string) => void;
  onReset?: () => void;
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export default function DiagramEditor({
  value,
  onChange,
  onReset,
  readOnly = false,
  disabled = false,
  placeholder = "Write your Mermaid diagram code here...",
  className = "",
}: DiagramEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const lines = value.split("\n");
  const lineCount = Math.max(lines.length, 1);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(event.target.value);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();

      const textarea = event.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const updatedValue =
        value.substring(0, start) + "  " + value.substring(end);

      onChange(updatedValue);

      requestAnimationFrame(() => {
        textarea.selectionStart = start + 2;
        textarea.selectionEnd = start + 2;
      });
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "s"
    ) {
      event.preventDefault();
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen((previous) => !previous);
  };

  return (
    <section
      className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-surface ${
        isFullscreen
          ? "fixed inset-3 z-50 shadow-2xl"
          : "relative"
      } ${className}`}
      aria-label="Mermaid diagram code editor"
    >
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Code2 size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">
              Diagram Editor
            </h2>
            <p className="text-xs text-[#8B949E]">
              Mermaid syntax
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value || disabled}
            title="Copy diagram code"
            aria-label="Copy diagram code"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              disabled={disabled || !value}
              title="Reset diagram"
              aria-label="Reset diagram"
              className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={15} />
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3]"
          >
            {isFullscreen ? (
              <Minimize2 size={15} />
            ) : (
              <Maximize2 size={15} />
            )}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex min-h-80 flex-1 overflow-hidden bg-canvas">
        {/* Line Numbers */}
        <div
          aria-hidden="true"
          className="w-12 shrink-0 select-none overflow-hidden border-r border-border py-4 text-right font-mono text-xs leading-6 text-[#484F58]"
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index} className="pr-3">
              {index + 1}
            </div>
          ))}
        </div>

        {/* Code Input */}
        <div className="relative min-w-0 flex-1">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            readOnly={readOnly}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            placeholder={placeholder}
            aria-label="Mermaid diagram source code"
            className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent px-4 py-4 font-mono text-[13px] leading-6 text-[#E6EDF3] caret-primary outline-none placeholder:text-[#484F58] disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      </div>

      {/* Editor Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5">
        <div className="flex items-center gap-3 text-[11px] text-[#8B949E]">
          <span>Mermaid</span>
          <span>{lineCount} lines</span>
          <span>{value.length} characters</span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-privacy">
          <span className="h-1.5 w-1.5 rounded-full bg-privacy" />
          Browser-based editor
        </div>
      </div>
    </section>
  );
}
