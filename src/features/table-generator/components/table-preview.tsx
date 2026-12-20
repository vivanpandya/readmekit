"use client";

import { useState } from "react";
import { Table2, Copy, Download, Check, Code2, Eye, FileText } from "lucide-react";

import type { ColumnAlignment } from "./alignment-controls";

interface TablePreviewProps {
  headers: string[];
  rows: string[][];
  alignments: ColumnAlignment[];
  fileName?: string;
  className?: string;
}

type PreviewTab = "table" | "markdown";

const escapeMarkdownCell = (value: string): string => {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>").trim();
};

const getAlignmentSeparator = (alignment: ColumnAlignment): string => {
  switch (alignment) {
    case "center":
      return ":---:";
    case "right":
      return "---:";
    default:
      return ":---";
  }
};

export const generateMarkdownTable = (
  headers: string[],
  rows: string[][],
  alignments: ColumnAlignment[]
): string => {
  if (headers.length === 0) {
    return "";
  }

  const formattedHeaders = headers.map(escapeMarkdownCell);

  const separator = headers.map((_, index) => getAlignmentSeparator(alignments[index] ?? "left"));

  const formattedRows = rows.map((row) => {
    const cells = headers.map((_, index) => escapeMarkdownCell(row[index] ?? ""));

    return `| ${cells.join(" | ")} |`;
  });

  return [
    `| ${formattedHeaders.join(" | ")} |`,
    `| ${separator.join(" | ")} |`,
    ...formattedRows,
  ].join("\n");
};

export default function TablePreview({
  headers,
  rows,
  alignments,
  fileName = "table.md",
  className = "",
}: TablePreviewProps) {
  const [activeTab, setActiveTab] = useState<PreviewTab>("table");
  const [copied, setCopied] = useState(false);

  const markdown = generateMarkdownTable(headers, rows, alignments);

  const hasData = headers.length > 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName.endsWith(".md") ? fileName : `${fileName}.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getTextAlignment = (alignment: ColumnAlignment): string => {
    switch (alignment) {
      case "center":
        return "text-center";
      case "right":
        return "text-right";
      default:
        return "text-left";
    }
  };

  if (!hasData) {
    return (
      <section
        className={`rounded-xl border border-border bg-surface p-8 text-center ${className}`}
      >
        <Table2 size={32} className="mx-auto text-[#8B949E]" />

        <h2 className="mt-3 text-sm font-semibold text-[#E6EDF3]">Table Preview</h2>

        <p className="mt-1 text-xs text-[#8B949E]">
          Add your table data to see the generated preview.
        </p>
      </section>
    );
  }

  return (
    <section className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Table2 size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Table Preview</h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">Preview and export your Markdown table.</p>
          </div>
        </div>

        <span className="rounded-md border border-privacy/20 bg-privacy/10 px-2.5 py-1 text-xs font-medium text-privacy">
          Markdown ready
        </span>
      </div>

      <div className="space-y-4 p-5">
        {/* Table Statistics */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#8B949E]">
          <span>
            <strong className="text-[#E6EDF3]">{headers.length}</strong> columns
          </span>

          <span className="text-border">•</span>

          <span>
            <strong className="text-[#E6EDF3]">{rows.length}</strong> rows
          </span>

          <span className="text-border">•</span>

          <span>
            <strong className="text-[#E6EDF3]">{markdown.length.toLocaleString()}</strong>{" "}
            characters
          </span>
        </div>

        {/* Preview Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1 rounded-lg border border-border bg-canvas p-1">
            <button
              type="button"
              onClick={() => setActiveTab("table")}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "table"
                  ? "bg-primary text-white"
                  : "text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              <Eye size={14} />
              Table Preview
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("markdown")}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "markdown"
                  ? "bg-primary text-white"
                  : "text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              <Code2 size={14} />
              Markdown
            </button>
          </div>
        </div>

        {/* Rendered Table */}
        {activeTab === "table" && (
          <div className="overflow-hidden rounded-lg border border-border bg-canvas">
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <Eye size={14} className="text-[#8B949E]" />

              <span className="text-xs font-medium text-[#E6EDF3]">Rendered Table</span>
            </div>

            <div className="overflow-x-auto p-4">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {headers.map((header, index) => (
                      <th
                        key={index}
                        className={`border border-border bg-surface px-4 py-3 font-semibold text-[#E6EDF3] ${getTextAlignment(
                          alignments[index] ?? "left"
                        )}`}
                      >
                        {header || `Column ${index + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.length > 0 ? (
                    rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="transition hover:bg-surface">
                        {headers.map((_, columnIndex) => (
                          <td
                            key={columnIndex}
                            className={`border border-border px-4 py-3 text-[#E6EDF3] ${getTextAlignment(
                              alignments[columnIndex] ?? "left"
                            )}`}
                          >
                            {row[columnIndex] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={headers.length}
                        className="border border-border px-4 py-8 text-center text-xs text-[#8B949E]"
                      >
                        No table rows available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Markdown Source */}
        {activeTab === "markdown" && (
          <div className="overflow-hidden rounded-lg border border-border bg-canvas">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-[#8B949E]" />

                <span className="text-xs font-medium text-[#E6EDF3]">Markdown Source</span>
              </div>

              <span className="text-[11px] text-[#8B949E]">{fileName}</span>
            </div>

            <pre className="max-h-100 min-h-45 overflow-auto p-4 font-mono text-xs leading-6 text-[#E6EDF3]">
              <code>{markdown}</code>
            </pre>
          </div>
        )}

        {/* Export Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!markdown}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2.5 text-sm font-medium text-[#E6EDF3] transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? <Check size={16} className="text-privacy" /> : <Copy size={16} />}

            {copied ? "Copied!" : "Copy Markdown"}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!markdown}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1F6FEB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={16} />
            Download .md
          </button>
        </div>
      </div>
    </section>
  );
}
