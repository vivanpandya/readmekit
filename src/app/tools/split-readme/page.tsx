"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MarkdownImage from "@/components/preview/markdown-image";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  ChevronDown,
  Clipboard,
  Code2,
  FileText,
  FolderArchive,
  Info,
  Scissors,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

type HeadingLevel = 1 | 2 | 3;

interface ReadmeSection {
  id: string;
  title: string;
  slug: string;
  content: string;
  lineCount: number;
}

const sampleReadme = `# Project Name

A short description of your project.

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## Features

- Fast and lightweight
- Easy to configure
- Built with TypeScript

## Installation

\`\`\`bash
npm install project-name
\`\`\`

## Usage

\`\`\`ts
import { createApp } from "project-name";

const app = createApp();
app.start();
\`\`\`

## Contributing

Contributions are welcome. Please open an issue before submitting a pull request.

## License

MIT
`;

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

function removeTocSection(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const output: string[] = [];
  let inCodeBlock = false;
  let skippingToc = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inCodeBlock = !inCodeBlock;
      if (!skippingToc) output.push(line);
      continue;
    }

    if (inCodeBlock) {
      if (!skippingToc) output.push(line);
      continue;
    }

    if (/^#{1,6}\s+(table of contents|contents)\s*#*\s*$/i.test(line.trim())) {
      skippingToc = true;
      continue;
    }

    if (skippingToc) {
      if (/^#{1,6}\s+/.test(line)) {
        skippingToc = false;
        output.push(line);
      }
      continue;
    }

    output.push(line);
  }

  return output.join("\n").trim();
}

function splitMarkdown(markdown: string, headingLevel: HeadingLevel): ReadmeSection[] {
  const cleanMarkdown = removeTocSection(markdown);
  const lines = cleanMarkdown.split("\n");
  const headingPattern = new RegExp(`^#{${headingLevel}}\\s+(.+?)\\s*#*\\s*$`);

  const chunks: Array<{ title: string; lines: string[] }> = [];
  let current: { title: string; lines: string[] } | null = null;
  let preamble: string[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inCodeBlock = !inCodeBlock;
    }

    const match = inCodeBlock ? null : line.match(headingPattern);

    if (match) {
      if (current) {
        chunks.push(current);
      } else if (preamble.some((item) => item.trim())) {
        chunks.push({ title: "Introduction", lines: preamble });
      }

      current = {
        title: match[1].replace(/[`*_~]/g, "").trim(),
        lines: [line],
      };
      preamble = [];
      continue;
    }

    if (current) {
      current.lines.push(line);
    } else {
      preamble.push(line);
    }
  }

  if (current) {
    chunks.push(current);
  } else if (preamble.some((item) => item.trim())) {
    chunks.push({ title: "Introduction", lines: preamble });
  }

  const slugCounts = new Map<string, number>();

  return chunks
    .map((chunk, index) => {
      const baseSlug = slugify(chunk.title);
      const count = slugCounts.get(baseSlug) ?? 0;
      slugCounts.set(baseSlug, count + 1);
      const slug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
      const content = chunk.lines.join("\n").trim();

      return {
        id: `${slug}-${index}`,
        title: chunk.title,
        slug,
        content,
        lineCount: content ? content.split("\n").length : 0,
      };
    })
    .filter((section) => section.content.length > 0);
}

export default function SplitReadmePage() {
  const [markdown, setMarkdown] = useState(sampleReadme);
  const [headingLevel, setHeadingLevel] = useState<HeadingLevel>(2);
  const [sections, setSections] = useState<ReadmeSection[]>([]);
  const [hasSplit, setHasSplit] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const stats = useMemo(() => {
    const trimmed = markdown.trim();
    return {
      characters: markdown.length,
      lines: markdown ? markdown.split("\n").length : 0,
      words: trimmed ? trimmed.split(/\s+/).length : 0,
    };
  }, [markdown]);

  const activeSection = sections.find((section) => section.id === selectedSection);

  const handleSplit = (): void => {
    setError("");

    if (!markdown.trim()) {
      setError("Paste your README Markdown before splitting it.");
      setSections([]);
      setHasSplit(false);
      return;
    }

    const result = splitMarkdown(markdown, headingLevel);

    if (result.length === 0) {
      setError(
        `No sections found at heading level ${"#".repeat(headingLevel)}. Try a different heading level.`
      );
      setSections([]);
      setHasSplit(false);
      return;
    }

    setSections(result);
    setSelectedSection(result[0].id);
    setHasSplit(true);
  };

  const copySection = async (): Promise<void> => {
    if (!activeSection) return;

    try {
      await navigator.clipboard.writeText(activeSection.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not access the clipboard. Check browser permissions.");
    }
  };

  const downloadSection = (): void => {
    if (!activeSection) return;

    const blob = new Blob([activeSection.content], {
      type: "text/markdown;charset=utf-8",
    });
    saveAs(blob, `${activeSection.slug}.md`);
  };

  const downloadZip = async (): Promise<void> => {
    if (sections.length === 0) return;

    setIsExporting(true);
    setError("");

    try {
      const zip = new JSZip();
      const folder = zip.folder("readme-sections");

      if (!folder) {
        throw new Error("Unable to create the ZIP folder.");
      }

      sections.forEach((section) => {
        folder.file(`${section.slug}.md`, section.content);
      });

      const readmeIndex = [
        "# Split README",
        "",
        "This folder contains sections extracted from the original README.",
        "",
        ...sections.map((section) => `- [${section.title}](./${section.slug}.md)`),
        "",
      ].join("\n");

      folder.file("README.md", readmeIndex);

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, "readme-sections.zip");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to create the ZIP file.");
    } finally {
      setIsExporting(false);
    }
  };

  const resetTool = (): void => {
    setMarkdown("");
    setSections([]);
    setSelectedSection("");
    setHasSplit(false);
    setCopied(false);
    setError("");
  };

  const loadSample = (): void => {
    setMarkdown(sampleReadme);
    setSections([]);
    setSelectedSection("");
    setHasSplit(false);
    setError("");
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      !file.name.toLowerCase().endsWith(".md") &&
      file.type !== "text/markdown" &&
      file.type !== "text/plain"
    ) {
      setError("Please choose a Markdown (.md) or text file.");
      event.target.value = "";
      return;
    }

    try {
      const text = await file.text();
      setMarkdown(text);
      setSections([]);
      setSelectedSection("");
      setHasSplit(false);
      setError("");
    } catch {
      setError("Unable to read this file.");
    }

    event.target.value = "";
  };

  return (
    <main className="min-h-screen bg-canvas text-foreground">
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
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to all tools
        </Link>

        <section className="mb-8">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Scissors size={22} />
          </div>
          <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Split README into Multiple Files
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Break a large README into smaller Markdown files using heading levels. Preview each
            section, copy it, or export everything as a ZIP.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            <ShieldCheck size={14} />
            100% Client-Side Processing
          </div>
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.7fr)]">
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Code2 size={17} className="text-primary" />
                <h2 className="text-sm font-semibold">Source README</h2>
              </div>
              <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-border px-3 text-xs text-[#C9D1D9] transition-colors hover:border-primary">
                <Upload size={14} />
                Upload .md
                <input
                  type="file"
                  accept=".md,.markdown,.txt,text/markdown,text/plain"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <textarea
              value={markdown}
              onChange={(event) => {
                setMarkdown(event.target.value);
                setHasSplit(false);
                setSections([]);
                setSelectedSection("");
                setError("");
              }}
              spellCheck={false}
              aria-label="Source README Markdown"
              placeholder="Paste your README.md content here..."
              className="min-h-105 w-full resize-y rounded-lg border border-border bg-canvas p-4 font-mono text-xs leading-6 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-4 font-mono text-xs text-muted-foreground">
                <span>{stats.lines} lines</span>
                <span>{stats.words.toLocaleString()} words</span>
                <span>{stats.characters.toLocaleString()} characters</span>
              </div>
              <button
                type="button"
                onClick={loadSample}
                className="text-xs text-primary hover:text-primary-hover"
              >
                Load sample
              </button>
            </div>
          </div>

          <aside className="h-fit rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <FolderArchive size={17} className="text-[#D29922]" />
              <h2 className="text-sm font-semibold">Split settings</h2>
            </div>

            <label className="mb-2 block text-xs font-medium text-[#C9D1D9]">
              Split at heading level
            </label>
            <div className="relative">
              <select
                value={headingLevel}
                onChange={(event) => {
                  setHeadingLevel(Number(event.target.value) as HeadingLevel);
                  setHasSplit(false);
                  setSections([]);
                }}
                className="h-10 w-full appearance-none rounded-md border border-border bg-canvas px-3 pr-9 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value={1}># Heading 1</option>
                <option value={2}>## Heading 2 (Recommended)</option>
                <option value={3}>### Heading 3</option>
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-3 text-muted-foreground"
              />
            </div>

            <div className="mt-4 rounded-lg border border-border bg-canvas p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#C9D1D9]">
                <Info size={14} className="text-primary" />
                How splitting works
              </div>
              <ul className="space-y-2 text-xs leading-5 text-muted-foreground">
                <li>• Each selected heading starts a new Markdown file.</li>
                <li>
                  • Content under a heading stays with that section until the next matching heading.
                </li>
                <li>• Text before the first heading is saved as Introduction.</li>
                <li>• Existing Table of Contents is excluded from the split.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleSplit}
              disabled={!markdown.trim()}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#388BFD] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Scissors size={16} />
              Split README
            </button>

            <button
              type="button"
              onClick={resetTool}
              className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-border px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
            >
              <X size={14} />
              Clear all
            </button>
          </aside>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <Info size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {hasSplit && (
          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-sm font-semibold">Split results</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {sections.length} Markdown {sections.length === 1 ? "file" : "files"} generated
                  locally.
                </p>
              </div>
              <button
                type="button"
                onClick={downloadZip}
                disabled={isExporting || sections.length === 0}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-[#388BFD] disabled:opacity-50"
              >
                <ArrowDownToLine size={15} />
                {isExporting ? "Creating ZIP..." : "Download all (.zip)"}
              </button>
            </div>

            <div className="grid min-w-0 lg:grid-cols-[280px_minmax(0,1fr)]">
              <div className="border-b border-border p-3 lg:border-b-0 lg:border-r">
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Generated files
                </p>
                <div className="space-y-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => {
                        setSelectedSection(section.id);
                        setCopied(false);
                      }}
                      className={`flex w-full items-start gap-2 rounded-md px-3 py-2.5 text-left transition-colors ${
                        selectedSection === section.id
                          ? "bg-primary/10 text-foreground"
                          : "text-muted-foreground hover:bg-canvas hover:text-[#C9D1D9]"
                      }`}
                    >
                      <FileText size={15} className="mt-0.5 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium">
                          {section.slug}.md
                        </span>
                        <span className="mt-1 block text-[10px] text-muted-foreground">
                          {section.lineCount} lines
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0">
                {activeSection ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText size={16} className="shrink-0 text-primary" />
                        <span className="truncate text-xs font-semibold">
                          {activeSection.slug}.md
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={copySection}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-[#C9D1D9] hover:border-primary"
                        >
                          {copied ? (
                            <Check size={13} className="text-privacy" />
                          ) : (
                            <Clipboard size={13} />
                          )}
                          {copied ? "Copied" : "Copy"}
                        </button>
                        <button
                          type="button"
                          onClick={downloadSection}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-[#C9D1D9] hover:border-primary"
                        >
                          <ArrowDownToLine size={13} />
                          Download
                        </button>
                      </div>
                    </div>

                    <div className="max-h-155 min-h-75 overflow-auto p-4 sm:p-5">
                      <article
                        className="
                          text-sm leading-7 text-[#C9D1D9]
                          [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-semibold
                          [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-semibold
                          [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold
                          [&_p]:my-3 [&_a]:text-primary [&_a]:underline
                          [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                          [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
                          [&_li]:my-1 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-canvas [&_pre]:p-4
                          [&_code]:rounded [&_code]:bg-canvas [&_code]:px-1 [&_code]:font-mono [&_code]:text-xs
                          [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:p-2 [&_td]:border [&_td]:border-border [&_td]:p-2
                        "
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{ img: MarkdownImage }}
                        >
                          {activeSection.content}
                        </ReactMarkdown>
                      </article>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-75 items-center justify-center text-sm text-muted-foreground">
                    Select a file to preview it.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-privacy/20 bg-privacy/5 p-4">
          <ShieldCheck size={19} className="mt-0.5 shrink-0 text-privacy" />
          <div>
            <p className="text-sm font-medium text-privacy">Your README stays in your browser</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Splitting, previewing and ZIP generation happen locally in your browser. No backend or
              external API is used.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
