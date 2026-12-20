"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowDownToLine,
  Check,
  Copy,
  FileCode2,
  GitBranch,
  Network,
  Workflow,
  Database,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Code2,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react";

type TemplateType = "flowchart" | "sequence" | "architecture" | "er";

interface DiagramTemplate {
  id: TemplateType;
  name: string;
  description: string;
  icon: typeof GitBranch;
  code: string;
}

const templates: DiagramTemplate[] = [
  {
    id: "flowchart",
    name: "Flowchart",
    description: "Visualize processes and decisions",
    icon: GitBranch,
    code: `flowchart TD
    A[Start] --> B{User logged in?}
    B -->|Yes| C[Dashboard]
    B -->|No| D[Login Page]
    D --> E[Authenticate]
    E --> C
    C --> F[End]`,
  },
  {
    id: "sequence",
    name: "Sequence Diagram",
    description: "Show interactions between components",
    icon: Workflow,
    code: `sequenceDiagram
    actor User
    participant UI as Frontend
    participant API as Backend
    participant DB as Database

    User->>UI: Login request
    UI->>API: Send credentials
    API->>DB: Validate user
    DB-->>API: User found
    API-->>UI: Authentication token
    UI-->>User: Login successful`,
  },
  {
    id: "architecture",
    name: "Architecture",
    description: "Visualize application architecture",
    icon: Network,
    code: `flowchart TB
    U[User] --> FE[Frontend]
    FE --> API[Application Layer]
    API --> AUTH[Authentication]
    API --> DB[(Database)]
    API --> CACHE[(Cache)]
    API --> STORAGE[File Storage]`,
  },
  {
    id: "er",
    name: "ER Diagram",
    description: "Visualize database relationships",
    icon: Database,
    code: `erDiagram
    USER ||--o{ PROJECT : creates
    PROJECT ||--o{ DOCUMENT : contains
    USER {
        int id PK
        string name
        string email
    }
    PROJECT {
        int id PK
        string title
        int user_id FK
    }
    DOCUMENT {
        int id PK
        string content
        int project_id FK
    }`,
  },
];

export default function MermaidEditorPage() {
  const generatedId = useId();
  const renderId = `mermaid-${generatedId.replace(/[^a-zA-Z0-9]/g, "")}`;

  const [diagram, setDiagram] = useState(templates[0].code);
  const [activeTemplate, setActiveTemplate] = useState<TemplateType>("flowchart");

  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [isRendering, setIsRendering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Live Mermaid rendering

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setIsRendering(true);
      setError("");

      try {
        const { default: mermaid } = await import("mermaid");

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "dark",
          fontFamily: "JetBrains Mono, monospace",
          themeVariables: {
            background: "#0D1117",
            primaryColor: "#161B22",
            primaryTextColor: "#E6EDF3",
            primaryBorderColor: "#2F81F7",
            lineColor: "#8B949E",
            secondaryColor: "#21262D",
            tertiaryColor: "#161B22",
            mainBkg: "#161B22",
            nodeBorder: "#2F81F7",
            clusterBkg: "#161B22",
            clusterBorder: "#30363D",
            titleColor: "#E6EDF3",
            edgeLabelBackground: "#0D1117",
            fontSize: "14px",
          },
          flowchart: {
            htmlLabels: false,
            curve: "linear",
          },
        });

        const result = await mermaid.render(`${renderId}-output`, diagram);

        if (!cancelled) {
          setSvg(result.svg);
          setError("");
        }
      } catch (renderError) {
        if (!cancelled) {
          setSvg("");
          setError(
            renderError instanceof Error
              ? renderError.message
              : "Unable to render this diagram. Check your Mermaid syntax."
          );
        }
      } finally {
        if (!cancelled) {
          setIsRendering(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [diagram, renderId]);

  // Select template

  const selectTemplate = (template: DiagramTemplate) => {
    setActiveTemplate(template.id);
    setDiagram(template.code);
  };

  // Copy Mermaid Markdown

  const copyDiagram = async () => {
    const markdown = `\`\`\`mermaid\n${diagram}\n\`\`\``;

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy diagram. Please try again.");
    }
  };

  // Download SVG

  const downloadSVG = () => {
    if (!svg) return;

    const svgBlob = new Blob([svg], {
      type: "image/svg+xml;charset=utf-8",
    });

    const url = URL.createObjectURL(svgBlob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "readmekit-diagram.svg";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  // Download PNG

  const downloadPNG = async () => {
    if (!svg) return;

    setExporting(true);

    try {
      const svgBlob = new Blob([svg], {
        type: "image/svg+xml;charset=utf-8",
      });

      const url = URL.createObjectURL(svgBlob);

      try {
        const image = new window.Image();

        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error("Unable to load SVG image."));
          image.src = url;
        });

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(image.naturalWidth * 2, 1200);
        canvas.height = Math.max(image.naturalHeight * 2, 800);

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas is not supported.");
        }

        context.fillStyle = "#0D1117";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const pngBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("PNG export failed."));
          }, "image/png");
        });

        const downloadUrl = URL.createObjectURL(pngBlob);
        const anchor = document.createElement("a");

        anchor.href = downloadUrl;
        anchor.download = "readmekit-diagram.png";
        anchor.click();

        URL.revokeObjectURL(downloadUrl);
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Unable to export PNG.");
    } finally {
      setExporting(false);
    }
  };

  const resetDiagram = () => {
    const template = templates.find((item) => item.id === activeTemplate);

    if (template) {
      setDiagram(template.code);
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

        {/* Page heading */}

        <section className="mb-8">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#DB61A2]/30 bg-[#DB61A2]/10 text-[#DB61A2]">
            <Workflow size={22} />
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Mermaid Diagram Editor
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Create technical diagrams using Mermaid syntax. Edit your code and see the diagram
            render instantly. Export it as SVG or PNG.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            <ShieldCheck size={14} />
            100% client-side rendering
          </div>
        </section>

        {/* Template selection */}

        <section className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Starter templates</h2>

            <span className="font-mono text-xs text-muted-foreground">4 templates</span>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {templates.map((template) => {
              const Icon = template.icon;
              const isActive = activeTemplate === template.id;

              return (
                <button
                  key={template.id}
                  onClick={() => selectTemplate(template)}
                  aria-pressed={isActive}
                  className={`flex min-h-24 flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                    isActive
                      ? "border-[#DB61A2] bg-[#DB61A2]/10"
                      : "border-border bg-surface hover:border-[#DB61A2]/60"
                  }`}
                >
                  <Icon
                    size={19}
                    className={isActive ? "text-[#DB61A2]" : "text-muted-foreground"}
                  />

                  <span className="text-sm font-semibold">{template.name}</span>

                  <span className="text-xs leading-5 text-muted-foreground">
                    {template.description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Editor and preview */}

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Code editor */}

          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex h-12 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2">
                <Code2 size={17} className="text-[#DB61A2]" />
                <h2 className="text-sm font-semibold">Mermaid code</h2>
              </div>

              <button
                onClick={resetDiagram}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="relative">
              <div className="absolute left-0 top-0 bottom-0 w-11 border-r border-border bg-surface pt-4 text-right font-mono text-xs leading-6 text-[#6E7681]">
                {diagram.split("\n").map((_, index) => (
                  <div key={index} className="pr-3">
                    {index + 1}
                  </div>
                ))}
              </div>

              <textarea
                value={diagram}
                onChange={(event) => {
                  setDiagram(event.target.value);
                  setActiveTemplate(
                    templates.some((template) => template.code === event.target.value)
                      ? activeTemplate
                      : "flowchart"
                  );
                }}
                spellCheck={false}
                aria-label="Mermaid diagram source code"
                className="min-h-110 w-full resize-y bg-canvas py-4 pl-14 pr-4 font-mono text-xs leading-6 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                placeholder="Write Mermaid code here..."
              />
            </div>

            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <span className="font-mono text-xs text-muted-foreground">
                {diagram.split("\n").length} lines
              </span>

              <button
                onClick={copyDiagram}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium hover:border-[#DB61A2]"
              >
                {copied ? <Check size={14} className="text-privacy" /> : <Copy size={14} />}

                {copied ? "Copied" : "Copy Mermaid"}
              </button>
            </div>
          </section>

          {/* Live preview */}

          <section className="flex min-h-125 flex-col overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex h-12 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2">
                <ImageIcon size={17} className="text-privacy" />

                <h2 className="text-sm font-semibold">Live preview</h2>
              </div>

              <div className="flex items-center gap-2">
                {isRendering ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-primary" />
                    <span className="font-mono text-xs text-muted-foreground">Rendering</span>
                  </>
                ) : error ? (
                  <span className="font-mono text-xs text-destructive">Error</span>
                ) : (
                  <span className="font-mono text-xs text-privacy">SVG ready</span>
                )}
              </div>
            </div>

            <div
              className="flex flex-1 items-center justify-center overflow-auto bg-canvas p-5"
              aria-live="polite"
            >
              {error ? (
                <div className="max-w-md rounded-lg border border-destructive/30 bg-destructive/5 p-5">
                  <div className="mb-3 flex items-center gap-2 text-destructive">
                    <AlertCircle size={19} />
                    <h3 className="text-sm font-semibold">Diagram syntax error</h3>
                  </div>

                  <pre className="max-h-64 overflow-auto whitespace-pre-wrap wrap-break-word font-mono text-xs leading-5 text-muted-foreground">
                    {error}
                  </pre>

                  <p className="mt-3 text-xs text-muted-foreground">
                    Check your Mermaid syntax and try again.
                  </p>
                </div>
              ) : svg ? (
                <iframe
                  title="Rendered Mermaid diagram"
                  srcDoc={svg}
                  sandbox=""
                  className="h-100 w-full border-0 bg-transparent"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <Loader2 size={26} className="animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Preparing diagram preview...</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
              <span className="font-mono text-xs text-muted-foreground">Mermaid SVG renderer</span>

              <div className="flex gap-2">
                <button
                  onClick={downloadSVG}
                  disabled={!svg || !!error}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium hover:border-[#DB61A2] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDownToLine size={14} />
                  SVG
                </button>

                <button
                  onClick={downloadPNG}
                  disabled={!svg || !!error || exporting}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-[#DB61A2] px-3 text-xs font-medium text-white hover:bg-[#E477B2] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {exporting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <ArrowDownToLine size={14} />
                  )}
                  PNG
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Markdown output */}

        <section className="mt-6 rounded-xl border border-border bg-surface p-5">
          <div className="mb-3 flex items-center gap-2">
            <FileCode2 size={18} className="text-primary" />

            <h2 className="text-sm font-semibold">GitHub Markdown output</h2>
          </div>

          <pre className="overflow-x-auto rounded-lg border border-border bg-canvas p-4 font-mono text-xs leading-6 text-[#C9D1D9]">
            {`\`\`\`mermaid\n${diagram}\n\`\`\``}
          </pre>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Paste this block directly into your GitHub README.md.
            </p>

            <button
              onClick={copyDiagram}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium hover:border-primary"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy Markdown block"}
            </button>
          </div>
        </section>

        {/* Privacy notice */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-privacy/20 bg-privacy/5 p-4">
          <ShieldCheck size={19} className="mt-0.5 shrink-0 text-privacy" />

          <div>
            <p className="text-sm font-medium text-privacy">Your diagrams stay in your browser</p>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Mermaid rendering and image exports happen locally. Your diagram source is not sent to
              an external server.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
