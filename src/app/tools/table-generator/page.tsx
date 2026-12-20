"use client";

import { useMemo, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Clipboard,
  Code2,
  Download,
  FileSpreadsheet,
  Table2,
  Trash2,
} from "lucide-react";

type Alignment = "left" | "center" | "right";
type InputMode = "auto" | "csv" | "tsv" | "html";

type ParsedTable = {
  headers: string[];
  rows: string[][];
};

const SAMPLE = `name,role,department
Ada Lovelace,Engineer,Research
Grace Hopper,Computer Scientist,Engineering
Alan Turing,Mathematician,Computing`;

function parseDelimited(input: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];

    if (char === '"') {
      if (inQuotes && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === delimiter) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && input[i + 1] === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

function parseHtmlTable(input: string): string[][] {
  if (typeof window === "undefined") return [];
  const documentFromInput = new DOMParser().parseFromString(input, "text/html");
  const table = documentFromInput.querySelector("table");
  if (!table) return [];

  return Array.from(table.querySelectorAll("tr"))
    .map((tr) =>
      Array.from(tr.querySelectorAll(":scope > th, :scope > td")).map(
        (cell) => cell.textContent?.replace(/\s+/g, " ").trim() ?? "",
      ),
    )
    .filter((row) => row.length > 0);
}

function normalizeRows(rows: string[][]): ParsedTable {
  if (rows.length === 0) return { headers: [], rows: [] };

  const width = Math.max(...rows.map((row) => row.length));
  const padded = rows.map((row) =>
    Array.from({ length: width }, (_, index) => row[index] ?? ""),
  );

  return {
    headers: padded[0].map((cell, index) => cell.trim() || `Column ${index + 1}`),
    rows: padded.slice(1),
  };
}

function escapeMarkdownCell(value: string): string {
  return value
    .replace(/\r?\n/g, "<br>")
    .replace(/\|/g, "\\|")
    .trim();
}

function makeMarkdown(
  table: ParsedTable,
  alignments: Alignment[],
): string {
  if (table.headers.length === 0) return "";

  const header = `| ${table.headers.map(escapeMarkdownCell).join(" | ")} |`;
  const separator = `| ${table.headers
    .map((_, index) => {
      const alignment = alignments[index] ?? "left";
      if (alignment === "center") return ":---:";
      if (alignment === "right") return "---:";
      return ":---";
    })
    .join(" | ")} |`;
  const body = table.rows.map(
    (row) => `| ${row.map(escapeMarkdownCell).join(" | ")} |`,
  );

  return [header, separator, ...body].join("\n");
}

export default function TableGeneratorPage() {
  const [source, setSource] = useState(SAMPLE);
  const [inputMode, setInputMode] = useState<InputMode>("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const parsedRows = useMemo(() => {
    const trimmed = source.trim();
    if (!trimmed) return [];

    if (inputMode === "html" || (inputMode === "auto" && /<table[\s>]/i.test(trimmed))) {
      return parseHtmlTable(trimmed);
    }

    const delimiter =
      inputMode === "tsv" || (inputMode === "auto" && trimmed.includes("\t"))
        ? "\t"
        : ",";
    return parseDelimited(trimmed, delimiter);
  }, [source, inputMode]);

  const table = useMemo(() => {
    if (parsedRows.length === 0) return { headers: [], rows: [] };
    if (hasHeader) return normalizeRows(parsedRows);

    const width = Math.max(...parsedRows.map((row) => row.length));
    const headers = Array.from({ length: width }, (_, index) => `Column ${index + 1}`);
    return {
      headers,
      rows: parsedRows.map((row) =>
        Array.from({ length: width }, (_, index) => row[index] ?? ""),
      ),
    };
  }, [parsedRows, hasHeader]);

  const [alignments, setAlignments] = useState<Alignment[]>([]);
  const effectiveAlignments = table.headers.map(
    (_, index) => alignments[index] ?? "left",
  );
  const markdown = useMemo(
    () => makeMarkdown(table, effectiveAlignments),
    [table, effectiveAlignments],
  );

  function updateAlignment(index: number, alignment: Alignment) {
    setAlignments((current) => {
      const next = [...current];
      next[index] = alignment;
      return next;
    });
  }

  async function copyMarkdown() {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      setError("");
    } catch {
      setError("Clipboard access was blocked. Select and copy the Markdown manually.");
    }
  }

  function downloadMarkdown() {
    if (!markdown) return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "table.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function loadSample() {
    setSource(SAMPLE);
    setInputMode("csv");
    setHasHeader(true);
    setError("");
  }

  function clearInput() {
    setSource("");
    setError("");
  }

  return (
    <main className="min-h-screen bg-canvas text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#39C5CF]/40 bg-[#39C5CF]/10 text-[#39C5CF]">
              <Table2 size={22} />
            </div>
            <div>
              <p className="font-mono text-xs text-muted-foreground">READMEKIT / TOOLS</p>
              <h1 className="text-2xl font-semibold tracking-tight">Markdown Table Generator</h1>
            </div>
          </div>
          <span className="rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            100% client-side
          </span>
        </div>

        <div className="mb-6">
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Convert CSV, tab-separated data copied from Excel, or an HTML table into a clean
            GitHub-Flavored Markdown table. Your content stays in this browser.
          </p>
        </div>

        <section className="grid gap-5 lg:grid-cols-2" aria-label="Table generator workspace">
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet size={18} className="text-[#39C5CF]" />
                <h2 className="text-sm font-semibold">Source data</h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={loadSample}
                  className="rounded-md border border-primary/50 bg-primary/10 px-3 py-2 text-xs font-medium text-primary-hover hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Load sample
                </button>
                <button
                  type="button"
                  onClick={clearInput}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Trash2 size={13} /> Clear
                </button>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <label htmlFor="input-mode" className="text-xs text-muted-foreground">
                Input format
              </label>
              <select
                id="input-mode"
                value={inputMode}
                onChange={(event) => setInputMode(event.target.value as InputMode)}
                className="rounded-md border border-border bg-canvas px-2.5 py-1.5 text-xs text-[#C9D1D9] focus-visible:outline-2 focus-visible:outline-primary"
              >
                <option value="auto">Auto detect</option>
                <option value="csv">CSV</option>
                <option value="tsv">TSV / Excel</option>
                <option value="html">HTML table</option>
              </select>
              <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={hasHeader}
                  onChange={(event) => setHasHeader(event.target.checked)}
                  className="accent-primary"
                />
                First row is header
              </label>
            </div>

            <textarea
              value={source}
              onChange={(event) => {
                setSource(event.target.value);
                setError("");
              }}
              spellCheck={false}
              aria-label="Paste CSV, TSV, or HTML table source"
              placeholder="Paste CSV, TSV copied from Excel, or an HTML table..."
              className="min-h-90 w-full resize-y rounded-lg border border-border bg-canvas p-4 font-mono text-xs leading-6 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            />

            {error ? (
              <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                {parsedRows.length} source rows detected · {table.headers.length} columns
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Code2 size={18} className="text-[#39C5CF]" />
                <h2 className="text-sm font-semibold">Markdown output</h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyMarkdown}
                  disabled={!markdown}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium text-[#C9D1D9] hover:border-[#39C5CF] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {copied ? <Check size={14} className="text-privacy" /> : <Clipboard size={14} />}
                  {copied ? "Copied" : "Copy Markdown"}
                </button>
                <button
                  type="button"
                  onClick={downloadMarkdown}
                  disabled={!markdown}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-primary/50 bg-primary/10 px-3 text-xs font-medium text-primary-hover hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Download size={14} /> Download
                </button>
              </div>
            </div>

            {table.headers.length > 0 ? (
              <>
                <div className="mb-4 overflow-x-auto rounded-lg border border-border">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-canvas">
                      <tr>
                        {table.headers.map((header, index) => (
                          <th key={`${header}-${index}`} className="border-b border-border px-3 py-3 font-semibold text-foreground">
                            <div className="flex min-w-24 flex-col gap-2">
                              <span>{header}</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Align ${header} left`}
                                  aria-pressed={effectiveAlignments[index] === "left"}
                                  onClick={() => updateAlignment(index, "left")}
                                  className={`rounded p-1 ${effectiveAlignments[index] === "left" ? "bg-primary/20 text-primary-hover" : "text-muted-foreground hover:text-white"}`}
                                >
                                  <AlignLeft size={13} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Align ${header} center`}
                                  aria-pressed={effectiveAlignments[index] === "center"}
                                  onClick={() => updateAlignment(index, "center")}
                                  className={`rounded p-1 ${effectiveAlignments[index] === "center" ? "bg-primary/20 text-primary-hover" : "text-muted-foreground hover:text-white"}`}
                                >
                                  <AlignCenter size={13} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Align ${header} right`}
                                  aria-pressed={effectiveAlignments[index] === "right"}
                                  onClick={() => updateAlignment(index, "right")}
                                  className={`rounded p-1 ${effectiveAlignments[index] === "right" ? "bg-primary/20 text-primary-hover" : "text-muted-foreground hover:text-white"}`}
                                >
                                  <AlignRight size={13} />
                                </button>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.slice(0, 8).map((row, rowIndex) => (
                        <tr key={rowIndex} className="odd:bg-surface even:bg-canvas/50">
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="border-b border-border/70 px-3 py-2.5 text-[#C9D1D9]">
                              {cell || <span className="text-[#6E7681]">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {table.rows.length > 8 && (
                  <p className="mb-3 text-xs text-muted-foreground">
                    Showing 8 of {table.rows.length} data rows in the visual preview.
                  </p>
                )}
              </>
            ) : (
              <div className="flex min-h-36 items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
                Paste some data to generate a table.
              </div>
            )}

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">GitHub Markdown</span>
                <span className="font-mono text-[11px] text-[#6E7681]">{markdown.length} characters</span>
              </div>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap wrap-break-word rounded-lg border border-border bg-canvas p-3 font-mono text-xs leading-5 text-[#C9D1D9]">
                {markdown || "Your Markdown table will appear here."}
              </pre>
            </div>
          </div>
        </section>

        <footer className="mt-8 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
          Table parsing and Markdown generation run locally in your browser. No data is uploaded.
        </footer>
      </div>
    </main>
  );
}
