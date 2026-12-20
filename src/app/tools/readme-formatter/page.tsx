"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MarkdownImage from "@/components/preview/markdown-image";
import { saveAs } from "file-saver";

import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  Clipboard,
  Code2,
  Eye,
  FileText,
  ListTree,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";

// --------------------------------------------------
// Types
// --------------------------------------------------

type PreviewTab = "markdown" | "preview";

interface FormatterOptions {
  cleanSpacing: boolean;
  normalizeMedia: boolean;
  generateToc: boolean;
}

// --------------------------------------------------
// Sample Markdown
// --------------------------------------------------

const sampleMarkdown = `# Project Name

A short description of your project.

## Features

- Feature one
- Feature two
- Feature three


## Tech Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Frontend |
| TypeScript | Programming language |

## Installation

Clone the repository:

\`\`\`bash
git clone https://github.com/username/project.git
npm install
npm run dev
\`\`\`

## Usage

Start the development server.

![Project Screenshot](media/screenshot.png)

## License

MIT License
`;

// --------------------------------------------------
// Markdown formatting helpers
// --------------------------------------------------

function normalizeMediaPaths(markdown: string): string {
  const lines = markdown.split("\n");
  let insideCodeBlock = false;

  return lines
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        insideCodeBlock = !insideCodeBlock;
        return line;
      }

      if (insideCodeBlock) return line;

      return line.replace(/(!?\]\()(?:(?:\.\/)+)?(media\/[^)\s]+)(\))/g, "$1./$2$3");
    })
    .join("\n");
}

function cleanMarkdownSpacing(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");

  const result: string[] = [];
  let insideCodeBlock = false;
  let previousWasBlank = false;

  for (const originalLine of lines) {
    const line = originalLine.trimEnd();

    if (/^\s*(```|~~~)/.test(line)) {
      insideCodeBlock = !insideCodeBlock;
      result.push(line);
      previousWasBlank = false;
      continue;
    }

    if (insideCodeBlock) {
      result.push(originalLine);
      continue;
    }

    if (line.trim() === "") {
      if (!previousWasBlank) {
        result.push("");
      }

      previousWasBlank = true;
      continue;
    }

    result.push(line.trim());
    previousWasBlank = false;
  }

  return result.join("\n").trim();
}

function insertTocHeading(markdown: string): string {
  const lines = markdown.split("\n");
  const headings: { text: string; slug: string; level: number }[] = [];
  const slugCounts: Record<string, number> = {};

  let insideCodeBlock = false;
  let skipOldToc = false;

  const filteredLines: string[] = [];

  // Remove an existing TOC before regenerating it.
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      insideCodeBlock = !insideCodeBlock;
      filteredLines.push(line);
      continue;
    }

    if (insideCodeBlock) {
      filteredLines.push(line);
      continue;
    }

    if (/^##\s+Table of Contents\s*$/i.test(line.trim())) {
      skipOldToc = true;
      continue;
    }

    if (skipOldToc) {
      if (/^#{1,6}\s+/.test(line)) {
        skipOldToc = false;
      } else {
        continue;
      }
    }

    filteredLines.push(line);
  }

  const cleanLines = filteredLines;
  insideCodeBlock = false;

  // Extract headings outside code blocks.
  for (const line of cleanLines) {
    if (/^\s*(```|~~~)/.test(line)) {
      insideCodeBlock = !insideCodeBlock;
      continue;
    }

    if (insideCodeBlock) continue;

    const match = line.match(/^(#{2,6})\s+(.+?)\s*#*\s*$/);

    if (!match) continue;

    const level = match[1].length;
    const text = match[2]
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~]/g, "")
      .trim();

    if (text.toLowerCase() === "table of contents") continue;

    const baseSlug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const count = slugCounts[baseSlug] ?? 0;
    slugCounts[baseSlug] = count + 1;

    const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`;

    headings.push({ text, slug, level });
  }

  if (headings.length === 0) {
    return cleanLines.join("\n");
  }

  const tocLines = [
    "## Table of Contents",
    "",
    ...headings.map(({ text, slug, level }) => `${"  ".repeat(level - 2)}- [${text}](#${slug})`),
    "",
  ];

  const firstHeadingIndex = cleanLines.findIndex((line) => /^#\s+/.test(line));

  const insertIndex = firstHeadingIndex >= 0 ? firstHeadingIndex + 1 : 0;

  cleanLines.splice(insertIndex, 0, ...tocLines);

  return cleanLines.join("\n");
}

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function ReadmeFormatterPage() {
  const [input, setInput] = useState(sampleMarkdown);
  const [output, setOutput] = useState("");
  const [activeTab, setActiveTab] = useState<PreviewTab>("preview");

  const [options, setOptions] = useState<FormatterOptions>({
    cleanSpacing: true,
    normalizeMedia: true,
    generateToc: true,
  });

  const [isFormatting, setIsFormatting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [hasFormatted, setHasFormatted] = useState(false);

  // --------------------------------------------------
  // Format Markdown
  // --------------------------------------------------

  const formatMarkdown = async (): Promise<void> => {
    if (!input.trim()) {
      setError("Please enter some Markdown first.");
      return;
    }

    setIsFormatting(true);
    setError("");

    try {
      let markdown = input;

      if (options.cleanSpacing) {
        markdown = cleanMarkdownSpacing(markdown);
      }

      if (options.normalizeMedia) {
        markdown = normalizeMediaPaths(markdown);
      }

      if (options.generateToc) {
        markdown = insertTocHeading(markdown);
      }

      setOutput(markdown);
      setHasFormatted(true);
      setActiveTab("preview");
    } catch (err: unknown) {
      console.error("Markdown formatting error:", err);
      setError(
        err instanceof Error ? err.message : "Something went wrong while formatting Markdown."
      );
    } finally {
      setIsFormatting(false);
    }
  };

  // --------------------------------------------------
  // Copy Markdown
  // --------------------------------------------------

  const copyMarkdown = async () => {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy Markdown. Check clipboard permissions.");
    }
  };

  // --------------------------------------------------
  // Download Markdown
  // --------------------------------------------------

  const downloadMarkdown = () => {
    if (!output) return;

    const blob = new Blob([output], {
      type: "text/markdown;charset=utf-8",
    });

    saveAs(blob, "README.md");
  };

  // --------------------------------------------------
  // Reset
  // --------------------------------------------------

  const resetFormatter = () => {
    setInput("");
    setOutput("");
    setError("");
    setCopied(false);
    setHasFormatted(false);
  };

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const inputStats = useMemo(() => {
    return {
      characters: input.length,
      lines: input ? input.split("\n").length : 0,
      words: input.trim() ? input.trim().split(/\s+/).length : 0,
    };
  }, [input]);

  const outputStats = useMemo(() => {
    return {
      characters: output.length,
      lines: output ? output.split("\n").length : 0,
      words: output.trim() ? output.trim().split(/\s+/).length : 0,
    };
  }, [output]);

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-canvas text-foreground">
      {/* Navbar */}

      <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary bg-surface font-mono text-sm font-bold text-primary">
              M↓
            </div>

            <span className="font-mono text-sm font-semibold">ReadmeKit</span>
          </Link>

          <Link
            href="/#tools"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            All tools
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}

        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to all tools
        </Link>

        {/* Hero */}

        <section className="mb-8">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D29922]/30 bg-[#D29922]/10 text-[#D29922]">
            <ListTree size={22} />
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            README Formatter & TOC Generator
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Clean messy Markdown, normalize relative image paths and generate a clickable Table of
            Contents for your GitHub README.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            <ShieldCheck size={14} />
            100% Client-Side Processing
          </div>
        </section>

        {/* Formatting options */}

        <section className="mb-6 rounded-xl border border-border bg-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <WandSparkles size={18} className="text-[#D29922]" />

            <h2 className="text-sm font-semibold">Formatting options</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {/* Spacing */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-canvas p-3">
              <input
                type="checkbox"
                checked={options.cleanSpacing}
                onChange={(event) =>
                  setOptions((previous) => ({
                    ...previous,
                    cleanSpacing: event.target.checked,
                  }))
                }
                className="mt-1 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
              />

              <div>
                <p className="text-xs font-semibold">Clean spacing</p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Remove extra blank lines and trailing spaces.
                </p>
              </div>
            </label>

            {/* Media paths */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-canvas p-3">
              <input
                type="checkbox"
                checked={options.normalizeMedia}
                onChange={(event) =>
                  setOptions((previous) => ({
                    ...previous,
                    normalizeMedia: event.target.checked,
                  }))
                }
                className="mt-1 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
              />

              <div>
                <p className="text-xs font-semibold">Normalize media paths</p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Standardize relative ./media image links.
                </p>
              </div>
            </label>

            {/* TOC */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-canvas p-3">
              <input
                type="checkbox"
                checked={options.generateToc}
                onChange={(event) =>
                  setOptions((previous) => ({
                    ...previous,
                    generateToc: event.target.checked,
                  }))
                }
                className="mt-1 accent-primary focus-visible:outline-2 focus-visible:outline-primary"
              />

              <div>
                <p className="text-xs font-semibold">Generate Table of Contents</p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Build links from your Markdown headings.
                </p>
              </div>
            </label>
          </div>
        </section>

        {/* Main editor */}

        <section className="overflow-hidden rounded-xl border border-border bg-surface">
          {/* Workspace toolbar */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <FileText size={17} className="text-[#D29922]" />

              <h2 className="text-sm font-semibold">Markdown workspace</h2>
            </div>

            <button
              type="button"
              onClick={resetFormatter}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-border px-3 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
            >
              <RefreshCw size={13} />
              Clear
            </button>
          </div>

          {/* Editor and preview */}

          <div className="grid min-w-0 lg:grid-cols-2">
            {/* Input editor */}

            <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
              <div className="flex h-12 items-center justify-between border-b border-border px-4">
                <span className="inline-flex items-center gap-2 text-xs font-semibold">
                  <Code2 size={15} className="text-primary" />
                  Input Markdown
                </span>

                <span className="font-mono text-xs text-muted-foreground">
                  {inputStats.lines} lines
                </span>
              </div>

              <textarea
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setHasFormatted(false);
                  setError("");
                }}
                spellCheck={false}
                aria-label="Input Markdown"
                placeholder="Paste your README Markdown here..."
                className="min-h-125 w-full resize-y bg-canvas p-4 font-mono text-xs leading-6 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              />

              <div className="flex flex-wrap justify-between gap-2 border-t border-border px-4 py-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {inputStats.characters.toLocaleString()} characters
                </span>

                <span className="font-mono text-xs text-muted-foreground">
                  {inputStats.words.toLocaleString()} words
                </span>
              </div>
            </div>

            {/* Output preview */}

            <div className="min-w-0">
              <div className="flex h-12 items-center justify-between border-b border-border px-4">
                <div className="flex items-center gap-2">
                  <Eye size={15} className="text-privacy" />

                  <span className="text-xs font-semibold">Output</span>
                </div>

                <div className="flex rounded-md border border-border bg-canvas p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("markdown")}
                    className={`rounded px-2.5 py-1 text-xs ${
                      activeTab === "markdown"
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Markdown
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("preview")}
                    className={`rounded px-2.5 py-1 text-xs ${
                      activeTab === "preview"
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              <div className="min-h-125 max-h-212.5 overflow-auto bg-canvas p-4">
                {!output ? (
                  <div className="flex min-h-112.5 flex-col items-center justify-center text-center">
                    <Sparkles size={30} className="mb-3 text-muted-foreground" />

                    <p className="text-sm font-medium">Your formatted README will appear here</p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Click Format Markdown to get started.
                    </p>
                  </div>
                ) : activeTab === "markdown" ? (
                  <pre className="whitespace-pre-wrap wrap-break-word font-mono text-xs leading-6 text-[#C9D1D9]">
                    {output}
                  </pre>
                ) : (
                  <article
                    className="
                      text-sm leading-7 text-[#C9D1D9]
                      [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-semibold
                      [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-semibold
                      [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold
                      [&_p]:my-3
                      [&_a]:text-primary [&_a]:underline
                      [&_strong]:text-foreground
                      [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                      [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
                      [&_li]:my-1
                      [&_hr]:my-6 [&_hr]:border-border
                      [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse
                      [&_th]:border [&_th]:border-border [&_th]:bg-surface [&_th]:p-2 [&_th]:text-left
                      [&_td]:border [&_td]:border-border [&_td]:p-2
                      [&_code]:rounded [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs
                      [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-4
                      [&_pre_code]:bg-transparent [&_pre_code]:p-0
                      [&_img]:max-w-full
                    "
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: MarkdownImage }}>
                      {output}
                    </ReactMarkdown>
                  </article>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {outputStats.characters.toLocaleString()} characters
                </span>

                <span className="font-mono text-xs text-muted-foreground">
                  {outputStats.lines} lines
                </span>
              </div>
            </div>
          </div>

          {/* Error */}

          {error && (
            <div
              role="alert"
              className="border-t border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive"
            >
              {error}
            </div>
          )}

          {/* Format action */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
            <p className="text-xs text-muted-foreground">
              {hasFormatted ? "Markdown formatting completed." : "Ready to format your Markdown."}
            </p>

            <button
              type="button"
              onClick={formatMarkdown}
              disabled={isFormatting || !input.trim()}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-[#388BFD] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isFormatting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <WandSparkles size={16} />
              )}

              {isFormatting ? "Formatting..." : "Format Markdown"}
            </button>
          </div>
        </section>

        {/* Export */}

        <section className="mt-6 rounded-xl border border-border bg-surface p-5">
          <div className="mb-3 flex items-center gap-2">
            <ArrowDownToLine size={18} className="text-primary" />

            <h2 className="text-sm font-semibold">Export formatted README</h2>
          </div>

          <p className="mb-4 text-xs leading-5 text-muted-foreground">
            Copy your cleaned Markdown or download it as a README.md file ready for your GitHub
            repository.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={copyMarkdown}
              disabled={!output}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-canvas px-4 text-sm font-medium transition-colors hover:border-primary disabled:opacity-40"
            >
              {copied ? <Check size={16} className="text-privacy" /> : <Clipboard size={16} />}

              {copied ? "Copied" : "Copy Markdown"}
            </button>

            <button
              type="button"
              onClick={downloadMarkdown}
              disabled={!output}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-[#388BFD] disabled:opacity-40"
            >
              <ArrowDownToLine size={16} />
              Download README.md
            </button>
          </div>
        </section>

        {/* Privacy notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-privacy/20 bg-privacy/5 p-4">
          <ShieldCheck size={19} className="mt-0.5 shrink-0 text-privacy" />

          <div>
            <p className="text-sm font-medium text-privacy">Your files stay in your browser</p>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Markdown parsing, formatting, TOC generation and preview rendering happen locally. No
              backend or external API is required.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
