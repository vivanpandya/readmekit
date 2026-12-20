"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { convertDOCXToMarkdown, validateDOCXFile } from "@/lib/converters/docx-converter";

import {
  ArrowLeft,
  ArrowDownToLine,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  FileUp,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";

interface MediaAsset {
  name: string;
  data: Blob;
  type: string;
}

type ConversionStatus = "idle" | "processing" | "success" | "error";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DocxToReadmePage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [markdown, setMarkdown] = useState("");
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [status, setStatus] = useState<ConversionStatus>("idle");
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const handleFile = async (selectedFile: File) => {
    setError("");
    setWarnings([]);
    setMarkdown("");
    setMediaAssets([]);
    setFile(null);

    const validation = validateDOCXFile(selectedFile);

    if (!validation.valid) {
      setStatus("error");
      setError(validation.error ?? "Please select a valid DOCX file.");
      return;
    }

    setFile(selectedFile);
    setStatus("processing");

    try {
      setProgress("Converting document and extracting images...");

      const result = await convertDOCXToMarkdown(selectedFile);

      if (!result.markdown.trim()) {
        throw new Error("No readable content was found in this Word document.");
      }

      setMarkdown(result.markdown.replace(/\]\(images\//g, "](./media/"));
      setMediaAssets(
        result.images.map((image) => ({
          name: image.filename,
          data: image.blob,
          type: image.contentType,
        }))
      );
      setWarnings(result.warnings);

      setProgress("");
      setStatus("success");
    } catch (conversionError) {
      console.error("DOCX conversion failed:", conversionError);

      setStatus("error");
      setProgress("");

      setError(
        "Unable to convert this document. Please check that it is a valid DOCX file and try again."
      );
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      void handleFile(selectedFile);
    }

    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files[0];

    if (droppedFile) {
      void handleFile(droppedFile);
    }
  };

  const copyMarkdown = async () => {
    if (!markdown) return;

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy Markdown. Please try again.");
    }
  };

  const downloadMarkdown = () => {
    if (!markdown) return;

    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    saveAs(blob, "README.md");
  };

  const downloadZip = async () => {
    if (!markdown || !file) return;

    try {
      const zip = new JSZip();

      zip.file("README.md", markdown);

      if (mediaAssets.length > 0) {
        const mediaFolder = zip.folder("media");

        mediaAssets.forEach((asset) => {
          mediaFolder?.file(asset.name, asset.data);
        });
      }

      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      const baseName = file.name.replace(/\.docx$/i, "");

      saveAs(blob, `${baseName}-readme.zip`);
    } catch (zipError) {
      console.error("ZIP generation failed:", zipError);
      setError("Unable to create ZIP. Please try again.");
    }
  };

  const clearWorkspace = () => {
    setFile(null);
    setMarkdown("");
    setMediaAssets([]);
    setStatus("idle");
    setProgress("");
    setError("");
    setWarnings([]);
    setCopied(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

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

            <span className="font-mono text-sm font-semibold tracking-tight">ReadmeKit</span>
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

        {/* Page heading */}

        <section className="mb-8">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <FileText size={22} />
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">Word to README</h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Convert Word documents into GitHub-ready Markdown. Preserve tables, extract embedded
            images and download everything in one ZIP file.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            <ShieldCheck size={14} />
            100% client-side processing
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left panel */}

          <section className="space-y-5">
            <div className="rounded-xl border border-border bg-surface p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Upload document</h2>

                <span className="font-mono text-xs text-muted-foreground">.DOCX</span>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleInputChange}
                className="hidden"
              />

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                  isDragging
                    ? "border-primary bg-primary/10"
                    : "border-border bg-canvas hover:border-primary/70"
                }`}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Upload size={22} />
                </div>

                <p className="mb-2 text-sm font-medium">Drop your Word document here</p>

                <p className="mb-4 text-xs text-muted-foreground">or click to browse files</p>

                <span className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-muted-foreground">
                  DOCX files only
                </span>
              </div>

              {file && (
                <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-canvas p-3">
                  <FileText className="shrink-0 text-primary" size={22} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {formatBytes(file.size)}
                    </p>
                  </div>

                  <button
                    onClick={clearWorkspace}
                    aria-label="Remove document"
                    className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {status === "idle" && (
                <button
                  onClick={() => inputRef.current?.click()}
                  className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-white transition-colors hover:bg-[#388BFD]"
                >
                  <FileUp size={16} />
                  Choose DOCX file
                </button>
              )}
            </div>

            {/* Processing status */}

            {(status === "processing" || status === "success") && (
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  {status === "processing" ? (
                    <Loader2 size={19} className="animate-spin text-primary" />
                  ) : (
                    <CheckCircle2 size={19} className="text-privacy" />
                  )}

                  <div>
                    <p className="text-sm font-medium">
                      {status === "processing" ? "Processing document" : "Conversion completed"}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {status === "processing" ? progress : "Your Markdown is ready."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error */}

            {status === "error" && error && (
              <div
                role="alert"
                className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4"
              >
                <AlertCircle size={19} className="shrink-0 text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Warnings */}

            {warnings.length > 0 && (
              <div className="rounded-xl border border-[#D29922]/30 bg-[#D29922]/10 p-4">
                <p className="mb-2 text-sm font-medium text-[#D29922]">Conversion warnings</p>

                {warnings.map((warning, index) => (
                  <p key={index} className="mb-1 text-xs leading-5 text-muted-foreground">
                    {warning}
                  </p>
                ))}
              </div>
            )}

            {/* Extracted assets */}

            {status === "success" && (
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Extracted assets</h3>

                  <span className="font-mono text-xs text-muted-foreground">
                    {mediaAssets.length} images
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <ImageIcon size={19} className="text-[#39C5CF]" />

                  <p className="text-xs text-muted-foreground">
                    {mediaAssets.length > 0
                      ? "Images will be included in the media folder."
                      : "No embedded images found in this document."}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Right panel: Markdown preview */}

          <section className="flex min-h-125 flex-col overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <FileText size={17} className="text-primary" />

                <h2 className="text-sm font-semibold">Markdown output</h2>
              </div>

              <span className="font-mono text-xs text-muted-foreground">README.md</span>
            </div>

            <div className="flex-1 bg-canvas p-4">
              {markdown ? (
                <pre className="max-h-150 overflow-auto whitespace-pre-wrap wrap-break-word font-mono text-xs leading-6 text-[#C9D1D9]">
                  {markdown}
                </pre>
              ) : (
                <div className="flex h-full min-h-80 flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                    <FileText size={26} />
                  </div>

                  <p className="text-sm font-medium text-foreground">No Markdown generated yet</p>

                  <p className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">
                    Upload a Word document to see your GitHub-ready Markdown here.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
              <span className="font-mono text-xs text-muted-foreground">
                {markdown ? `${markdown.length.toLocaleString()} characters` : "Waiting for input"}
              </span>

              <button
                onClick={copyMarkdown}
                disabled={!markdown}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy Markdown"}
              </button>
            </div>
          </section>
        </div>

        {/* Export actions */}

        <section className="mt-6 rounded-xl border border-border bg-surface p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold">Export your README</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Download your Markdown document or bundle it with extracted images.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={downloadMarkdown}
              disabled={!markdown}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-canvas px-4 text-sm font-medium transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDownToLine size={16} />
              Download .md
            </button>

            <button
              onClick={downloadZip}
              disabled={!markdown || status !== "success"}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-[#388BFD] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Archive size={16} />
              Download ZIP with media
            </button>
          </div>
        </section>

        {/* Privacy notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-privacy/20 bg-privacy/5 p-4">
          <ShieldCheck size={19} className="mt-0.5 shrink-0 text-privacy" />

          <div>
            <p className="text-sm font-medium text-privacy">Your files stay on your device</p>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Documents are processed locally in your browser. ReadmeKit does not upload your files
              to a backend server.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
