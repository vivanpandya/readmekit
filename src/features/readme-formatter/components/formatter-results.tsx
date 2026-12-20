"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  ArrowRight,
  CheckCircle2,
  Hash,
  AlignLeft,
  Type,
} from "lucide-react";

interface FormatterResultsProps {
  originalContent: string;
  formattedContent: string;
  fileName?: string;
  onReset?: () => void;
  className?: string;
}

type ResultTab = "formatted" | "original";

const getStats = (content: string) => {
  const trimmed = content.trim();

  return {
    characters: content.length,
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    lines: content ? content.split("\n").length : 0,
  };
};

export default function FormatterResults({
  originalContent,
  formattedContent,
  fileName = "README.md",
  onReset,
  className = "",
}: FormatterResultsProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("formatted");

  const [copied, setCopied] = useState(false);

  const formattedStats = getStats(formattedContent);

  const isFormatted = originalContent !== formattedContent;

  const currentContent = activeTab === "formatted" ? formattedContent : originalContent;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedContent);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([formattedContent], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName.endsWith(".md") ? fileName : `${fileName}.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      label: "Characters",
      value: formattedStats.characters,
      icon: Type,
    },
    {
      label: "Words",
      value: formattedStats.words,
      icon: Hash,
    },
    {
      label: "Lines",
      value: formattedStats.lines,
      icon: AlignLeft,
    },
  ];

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      aria-label="Markdown formatting results"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-privacy/10 text-privacy">
            <CheckCircle2 size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Formatting Results</h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Review and export your formatted README.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-privacy/20 bg-privacy/10 px-2.5 py-1 text-xs font-medium text-privacy">
          <CheckCircle2 size={13} />
          Formatting complete
        </span>
      </div>

      <div className="space-y-5 p-5">
        {/* Formatting Summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div key={stat.label} className="rounded-lg border border-border bg-canvas p-3">
                <div className="flex items-center gap-2 text-[#8B949E]">
                  <Icon size={15} />
                  <span className="text-xs">{stat.label}</span>
                </div>

                <p className="mt-2 text-xl font-semibold tabular-nums text-[#E6EDF3]">
                  {stat.value.toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Comparison Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-canvas px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#8B949E]">
            <FileText size={15} />
            <span>Original</span>

            <ArrowRight size={14} />

            <span className="font-medium text-[#E6EDF3]">Formatted README</span>
          </div>

          <span
            className={`text-xs font-medium ${isFormatted ? "text-privacy" : "text-[#8B949E]"}`}
          >
            {isFormatted ? "Changes applied" : "Already formatted"}
          </span>
        </div>

        {/* Preview Header */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-lg border border-border bg-canvas p-1">
              <button
                type="button"
                onClick={() => setActiveTab("formatted")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === "formatted"
                    ? "bg-primary text-white"
                    : "text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                Formatted
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("original")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === "original"
                    ? "bg-primary text-white"
                    : "text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                Original
              </button>
            </div>

            <span className="text-xs text-[#8B949E]">
              {activeTab === "formatted" ? "Formatted Markdown" : "Original Markdown"}
            </span>
          </div>

          {/* Markdown Output */}
          <div className="overflow-hidden rounded-lg border border-border bg-canvas">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-[#8B949E]" />

                <span className="text-xs font-medium text-[#E6EDF3]">{fileName}</span>
              </div>

              <span className="text-[11px] text-[#8B949E]">Markdown</span>
            </div>

            <pre className="max-h-125 min-h-55 overflow-auto p-4 font-mono text-xs leading-6 text-[#E6EDF3]">
              <code>{currentContent || "No content available."}</code>
            </pre>

            <div className="border-t border-border px-4 py-2">
              <span className="text-[11px] text-[#8B949E]">
                {getStats(currentContent).lines} lines · {currentContent.length} characters
              </span>
            </div>
          </div>
        </div>

        {/* Export Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!formattedContent}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2.5 text-sm font-medium text-[#E6EDF3] transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied!" : "Copy Markdown"}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!formattedContent}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F6FEB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={16} />
            Download README.md
          </button>
        </div>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full text-center text-xs text-[#8B949E] transition hover:text-primary"
          >
            Format another README
          </button>
        )}
      </div>
    </section>
  );
}
