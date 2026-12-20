"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MarkdownImage from "@/components/preview/markdown-image";
import { saveAs } from "file-saver";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
  ArrowDownToLine,
  ArrowLeft,
  Blocks,
  Check,
  Code2,
  Copy,
  Eye,
  FileText,
  GripVertical,
  Layers,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface ReadmeSection {
  id: string;
  title: string;
  content: string;
  description: string;
}

interface SectionTemplate {
  id: string;
  title: string;
  description: string;
  content: string;
}

// --------------------------------------------------
// Default README section library
// --------------------------------------------------

const sectionTemplates: SectionTemplate[] = [
  {
    id: "project",
    title: "Project Title & Badges",
    description: "Project name, tagline and badges",
    content: `# Project Name

![GitHub stars](https://img.shields.io/github/stars/username/repository)
![GitHub license](https://img.shields.io/github/license/username/repository)

A short and clear description of your project.

`,
  },
  {
    id: "description",
    title: "Description",
    description: "Explain what your project does",
    content: `## About the Project

Describe your project, the problem it solves, and why you built it.

### Why this project?

Explain the motivation behind this project and what makes it useful.

`,
  },
  {
    id: "features",
    title: "Features",
    description: "Highlight the main capabilities",
    content: `## Features

- Feature one
- Feature two
- Feature three
- Feature four

`,
  },
  {
    id: "tech-stack",
    title: "Tech Stack",
    description: "List technologies and tools",
    content: `## Tech Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Frontend framework |
| TypeScript | Programming language |
| Tailwind CSS | Styling |
| Node.js | Runtime |

`,
  },
  {
    id: "installation",
    title: "Installation",
    description: "Show how to install your project",
    content: `## Installation

Clone the repository:

\`\`\`bash
git clone https://github.com/username/repository.git
\`\`\`

Navigate into the project:

\`\`\`bash
cd repository
\`\`\`

Install dependencies:

\`\`\`bash
npm install
\`\`\`

`,
  },
  {
    id: "usage",
    title: "Usage",
    description: "Explain how to run the project",
    content: `## Usage

Start the development server:

\`\`\`bash
npm run dev
\`\`\`

Open your browser and visit:

\`\`\`
http://localhost:3000
\`\`\`

`,
  },
  {
    id: "api",
    title: "API Reference",
    description: "Document endpoints and parameters",
    content: `## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/items | Get all items |
| POST | /api/items | Create an item |
| PUT | /api/items/:id | Update an item |
| DELETE | /api/items/:id | Delete an item |

`,
  },
  {
    id: "contributing",
    title: "Contributing",
    description: "Invite community contributions",
    content: `## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Open a Pull Request.

`,
  },
  {
    id: "license",
    title: "License",
    description: "Add your project license",
    content: `## License

This project is licensed under the MIT License.

See the LICENSE file for details.

`,
  },
];

// --------------------------------------------------
// Initial sections
// --------------------------------------------------

const initialSections: ReadmeSection[] = [
  {
    ...sectionTemplates[0],
    id: "initial-project",
  },
  {
    ...sectionTemplates[1],
    id: "initial-description",
  },
  {
    ...sectionTemplates[2],
    id: "initial-features",
  },
  {
    ...sectionTemplates[3],
    id: "initial-tech-stack",
  },
  {
    ...sectionTemplates[4],
    id: "initial-installation",
  },
  {
    ...sectionTemplates[5],
    id: "initial-usage",
  },
  {
    ...sectionTemplates[8],
    id: "initial-license",
  },
];

// --------------------------------------------------
// Sortable section component
// --------------------------------------------------

interface SortableSectionProps {
  section: ReadmeSection;
  index: number;
  onChange: (id: string, content: string) => void;
  onRemove: (id: string) => void;
}

function SortableSection({ section, index, onChange, onRemove }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`overflow-hidden rounded-xl border bg-surface ${
        isDragging ? "border-primary" : "border-border"
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${section.title}`}
            className="shrink-0 cursor-grab rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-primary"
          >
            <GripVertical size={18} />
          </button>

          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-canvas font-mono text-xs text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{section.title}</p>

            <p className="truncate text-xs text-muted-foreground">{section.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(section.id)}
          aria-label={`Remove ${section.title}`}
          className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Trash2 size={15} />
        </button>
      </div>

      <div className="p-3">
        <textarea
          value={section.content}
          onChange={(event) => onChange(section.id, event.target.value)}
          aria-label={`Edit ${section.title}`}
          spellCheck={false}
          rows={Math.min(Math.max(section.content.split("\n").length, 4), 12)}
          className="w-full resize-y rounded-lg border border-border bg-canvas p-3 font-mono text-xs leading-6 text-[#C9D1D9] outline-none transition-colors placeholder:text-[#6E7681] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
        />
      </div>
    </div>
  );
}

// --------------------------------------------------
// Main README Builder
// --------------------------------------------------

export default function ReadmeBuilderPage() {
  const [sections, setSections] = useState<ReadmeSection[]>(initialSections);

  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  const [copied, setCopied] = useState(false);
  const [showLibrary, setShowLibrary] = useState(true);

  // Drag and drop sensors

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Generate Markdown

  const markdown = useMemo(() => {
    return sections
      .map((section) => section.content.trim())
      .filter(Boolean)
      .join("\n\n");
  }, [sections]);

  // Add section

  const addSection = (template: SectionTemplate) => {
    const newSection: ReadmeSection = {
      ...template,
      id: `${template.id}-${crypto.randomUUID()}`,
    };

    setSections((previous) => [...previous, newSection]);
  };

  // Update section

  const updateSection = (id: string, content: string) => {
    setSections((previous) =>
      previous.map((section) => (section.id === id ? { ...section, content } : section))
    );
  };

  // Remove section

  const removeSection = (id: string) => {
    setSections((previous) => previous.filter((section) => section.id !== id));
  };

  // Drag and drop reorder

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setSections((previous) => {
      const oldIndex = previous.findIndex((section) => section.id === active.id);

      const newIndex = previous.findIndex((section) => section.id === over.id);

      if (oldIndex === -1 || newIndex === -1) {
        return previous;
      }

      return arrayMove(previous, oldIndex, newIndex);
    });
  };

  // Copy Markdown

  const copyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);

      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Unable to copy Markdown.");
    }
  };

  // Download Markdown

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    saveAs(blob, "README.md");
  };

  // Reset builder

  const resetBuilder = () => {
    setSections(
      initialSections.map((section) => ({
        ...section,
      }))
    );
    setCopied(false);
  };

  // Check if a section is already added

  const getSectionCount = (templateId: string) => {
    return sections.filter((section) => section.id.startsWith(`${templateId}-`)).length;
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

        {/* Header */}

        <section className="mb-8">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#F0883E]/30 bg-[#F0883E]/10 text-[#F0883E]">
            <Blocks size={22} />
          </div>

          <h1 className="mb-2 text-2xl font-semibold tracking-tight sm:text-3xl">README Builder</h1>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Build professional GitHub README files using ready-made sections. Add, edit and
            rearrange sections while watching your Markdown update.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-privacy/30 bg-privacy/10 px-3 py-1.5 font-mono text-xs text-privacy">
            <ShieldCheck size={14} />
            100% client-side processing
          </div>
        </section>

        {/* Toolbar */}

        <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-2">
            <Layers size={17} className="text-[#F0883E]" />

            <span className="text-sm font-medium">Your README</span>

            <span className="rounded-md border border-border bg-canvas px-2 py-1 font-mono text-xs text-muted-foreground">
              {sections.length} sections
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetBuilder}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-[#F0883E] hover:text-foreground"
            >
              <RotateCcw size={14} />
              Reset
            </button>

            <button
              type="button"
              onClick={copyMarkdown}
              disabled={!markdown}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:border-primary disabled:opacity-40"
            >
              {copied ? <Check size={14} className="text-privacy" /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy Markdown"}
            </button>

            <button
              type="button"
              onClick={downloadMarkdown}
              disabled={!markdown}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-medium text-white transition-colors hover:bg-[#388BFD] disabled:opacity-40"
            >
              <ArrowDownToLine size={14} />
              Download README
            </button>
          </div>
        </section>

        {/* Main workspace */}

        <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left: Section editor */}

          <section className="min-w-0 space-y-5">
            {/* Section library */}

            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <button
                type="button"
                onClick={() => setShowLibrary(!showLibrary)}
                aria-expanded={showLibrary}
                className="flex w-full items-center justify-between gap-3 p-4 text-left focus-visible:outline-2 focus-visible:outline-primary"
              >
                <div className="flex items-center gap-2">
                  <Plus size={18} className="text-[#F0883E]" />

                  <div>
                    <h2 className="text-sm font-semibold">Section library</h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Select sections to add to your README
                    </p>
                  </div>
                </div>

                <span className="font-mono text-xs text-muted-foreground">
                  {showLibrary ? "Hide" : "Show"}
                </span>
              </button>

              {showLibrary && (
                <div className="border-t border-border p-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {sectionTemplates.map((template) => {
                      const count = getSectionCount(template.id);

                      return (
                        <button
                          key={template.id}
                          type="button"
                          onClick={() => addSection(template)}
                          className="group flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-canvas p-3 text-left transition-colors hover:border-[#F0883E] focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {template.title}
                            </p>

                            <p className="mt-1 truncate text-xs text-muted-foreground">
                              {template.description}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {count > 0 && (
                              <span className="font-mono text-xs text-muted-foreground">
                                {count}
                              </span>
                            )}

                            <Plus
                              size={15}
                              className="text-[#F0883E] transition-transform group-hover:scale-110"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Editable sections */}

            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Arrange your sections</h2>

                <span className="font-mono text-xs text-muted-foreground">Drag to reorder</span>
              </div>

              {sections.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface p-6 text-center">
                  <Layers size={27} className="mb-3 text-muted-foreground" />

                  <p className="text-sm font-medium">No sections added</p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Choose sections from the library above to start building your README.
                  </p>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={sections.map((section) => section.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3">
                      {sections.map((section, index) => (
                        <SortableSection
                          key={section.id}
                          section={section}
                          index={index}
                          onChange={updateSection}
                          onRemove={removeSection}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </section>

          {/* Right: Live preview */}

          <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface lg:sticky lg:top-20">
            {/* Preview header */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Eye size={17} className="text-privacy" />

                <h2 className="text-sm font-semibold">Live preview</h2>
              </div>

              <div className="flex rounded-md border border-border bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("edit")}
                  className={`rounded px-3 py-1.5 text-xs transition-colors ${
                    activeTab === "edit"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 size={13} />
                    Markdown
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`rounded px-3 py-1.5 text-xs transition-colors ${
                    activeTab === "preview"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Eye size={13} />
                    Preview
                  </span>
                </button>
              </div>
            </div>

            {/* Markdown / Preview content */}

            <div className="min-h-125 max-h-212.5 overflow-auto bg-canvas p-5">
              {activeTab === "edit" ? (
                markdown ? (
                  <pre className="whitespace-pre-wrap wrap-break-word font-mono text-xs leading-6 text-[#C9D1D9]">
                    {markdown}
                  </pre>
                ) : (
                  <div className="flex min-h-125 flex-col items-center justify-center text-center">
                    <FileText size={30} className="mb-3 text-muted-foreground" />

                    <p className="text-sm font-medium">Your Markdown will appear here</p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Add a section to start building.
                    </p>
                  </div>
                )
              ) : markdown ? (
                <article
                  className="
                    text-sm leading-7 text-[#C9D1D9]
                    [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-semibold
                    [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-semibold
                    [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold
                    [&_p]:my-3
                    [&_a]:text-primary [&_a]:underline
                    [&_strong]:font-semibold [&_strong]:text-foreground
                    [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                    [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
                    [&_li]:my-1
                    [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground
                    [&_hr]:my-6 [&_hr]:border-border
                    [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse
                    [&_th]:border [&_th]:border-border [&_th]:bg-surface [&_th]:p-2 [&_th]:text-left
                    [&_td]:border [&_td]:border-border [&_td]:p-2
                    [&_code]:rounded [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs
                    [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-4
                    [&_pre_code]:bg-transparent [&_pre_code]:p-0
                  "
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: MarkdownImage }}>
                    {markdown}
                  </ReactMarkdown>
                </article>
              ) : (
                <div className="flex min-h-125 flex-col items-center justify-center text-center">
                  <Eye size={30} className="mb-3 text-muted-foreground" />

                  <p className="text-sm font-medium">Nothing to preview yet</p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Add README sections to see the preview.
                  </p>
                </div>
              )}
            </div>

            {/* Preview footer */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
              <span className="font-mono text-xs text-muted-foreground">
                {markdown.length.toLocaleString()} characters
              </span>

              <button
                type="button"
                onClick={copyMarkdown}
                disabled={!markdown}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? <Check size={14} className="text-privacy" /> : <Copy size={14} />}

                {copied ? "Copied" : "Copy Markdown"}
              </button>
            </div>
          </section>
        </div>

        {/* Export section */}

        <section className="mt-6 rounded-xl border border-border bg-surface p-5">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={18} className="text-[#F0883E]" />

            <h2 className="text-sm font-semibold">Export your README</h2>
          </div>

          <p className="mb-4 text-xs leading-5 text-muted-foreground">
            Your sections are combined into one GitHub-ready Markdown document.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={copyMarkdown}
              disabled={!markdown}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-canvas px-4 text-sm font-medium transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy Markdown"}
            </button>

            <button
              type="button"
              onClick={downloadMarkdown}
              disabled={!markdown}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-[#388BFD] disabled:cursor-not-allowed disabled:opacity-40"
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
            <p className="text-sm font-medium text-privacy">Your README stays in your browser</p>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              All section editing, Markdown generation and preview rendering happen locally. No
              backend or external API is required.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
