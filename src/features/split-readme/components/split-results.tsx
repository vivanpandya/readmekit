"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Files,
  Hash,
  AlignLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export interface SplitResultItem {
  id: string;
  name: string;
  content: string;
  description?: string;
}

interface SplitResultsProps {
  results: SplitResultItem[];
  originalFileName?: string;
  onReset?: () => void;
  className?: string;
}

const getFileName = (name: string) => (name.endsWith(".md") ? name : `${name}.md`);

const getStats = (content: string) => {
  const trimmed = content.trim();

  return {
    characters: content.length,
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    lines: content ? content.split("\n").length : 0,
  };
};

export default function SplitResults({
  results,
  originalFileName = "README",
  onReset,
  className = "",
}: SplitResultsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(results[0]?.id ?? null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalCharacters = results.reduce((total, item) => total + item.content.length, 0);

  const totalWords = results.reduce((total, item) => total + getStats(item.content).words, 0);

  const handleCopy = async (item: SplitResultItem) => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopiedId(item.id);

      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleDownload = (item: SplitResultItem) => {
    const blob = new Blob([item.content], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = getFileName(item.name);

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadAll = () => {
    results.forEach((item, index) => {
      window.setTimeout(() => {
        handleDownload(item);
      }, index * 200);
    });
  };

  if (results.length === 0) {
    return (
      <section
        className={`rounded-xl border border-border bg-surface p-8 text-center ${className}`}
      >
        <Files size={32} className="mx-auto text-[#8B949E]" />

        <h2 className="mt-3 text-sm font-semibold text-[#E6EDF3]">No split results available</h2>

        <p className="mt-1 text-xs text-[#8B949E]">
          Upload a README and configure your split settings to get started.
        </p>
      </section>
    );
  }

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      aria-label="Markdown split results"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-privacy/10 text-privacy">
            <Check size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Split Results</h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Your README has been split successfully.
            </p>
          </div>
        </div>

        <span className="rounded-md border border-privacy/20 bg-privacy/10 px-2.5 py-1 text-xs font-medium text-privacy">
          {results.length} files generated
        </span>
      </div>

      <div className="space-y-5 p-5">
        {/* Summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-canvas p-3">
            <div className="flex items-center gap-2 text-[#8B949E]">
              <Files size={15} />
              <span className="text-xs">Total files</span>
            </div>

            <p className="mt-2 text-xl font-semibold tabular-nums text-[#E6EDF3]">
              {results.length}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-canvas p-3">
            <div className="flex items-center gap-2 text-[#8B949E]">
              <Hash size={15} />
              <span className="text-xs">Total words</span>
            </div>

            <p className="mt-2 text-xl font-semibold tabular-nums text-[#E6EDF3]">
              {totalWords.toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-canvas p-3">
            <div className="flex items-center gap-2 text-[#8B949E]">
              <AlignLeft size={15} />
              <span className="text-xs">Characters</span>
            </div>

            <p className="mt-2 text-xl font-semibold tabular-nums text-[#E6EDF3]">
              {totalCharacters.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Generated Files */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#E6EDF3]">Generated Markdown Files</h3>

            <span className="text-xs text-[#8B949E]">{originalFileName}</span>
          </div>

          <div className="space-y-3">
            {results.map((item, index) => {
              const stats = getStats(item.content);
              const isExpanded = expandedId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-lg border border-border bg-canvas"
                >
                  {/* File Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary">
                        <FileText size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#E6EDF3]">
                          {getFileName(item.name)}
                        </p>

                        <p className="mt-0.5 text-xs text-[#8B949E]">
                          Part {index + 1} · {stats.words} words · {stats.lines} lines
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        title="Copy Markdown"
                        className="rounded-md p-2 text-[#8B949E] transition hover:bg-surface hover:text-[#E6EDF3]"
                      >
                        {isCopied ? (
                          <Check size={16} className="text-privacy" />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        title="Download Markdown"
                        className="rounded-md p-2 text-[#8B949E] transition hover:bg-surface hover:text-[#E6EDF3]"
                      >
                        <Download size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        title={isExpanded ? "Collapse" : "Expand"}
                        className="rounded-md p-2 text-[#8B949E] transition hover:bg-surface hover:text-[#E6EDF3]"
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p className="border-t border-border px-3 py-2 text-xs text-[#8B949E]">
                      {item.description}
                    </p>
                  )}

                  {/* Content Preview */}
                  {isExpanded && (
                    <div className="border-t border-border">
                      <div className="flex items-center justify-between px-3 py-2">
                        <span className="text-xs font-medium text-[#8B949E]">Markdown Preview</span>

                        <span className="text-[11px] text-[#8B949E]">
                          {stats.characters.toLocaleString()} characters
                        </span>
                      </div>

                      <pre className="max-h-87.5 min-h-30 overflow-auto border-t border-border p-4 font-mono text-xs leading-6 text-[#E6EDF3]">
                        <code>{item.content || "Empty file"}</code>
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F6FEB]"
          >
            <Download size={16} />
            Download All Files
          </button>
        </div>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full text-center text-xs text-[#8B949E] transition hover:text-primary"
          >
            Split another README
          </button>
        )}
      </div>
    </section>
  );
}
