
import {
  FileText,
  Scissors,
  LayoutTemplate,
  Table2,
  GitBranch,
  ListTree,
} from "lucide-react";

import ToolCard from "@/components/homepage/tool-card";

const tools = [
  {
    title: "Word to README",
    description:
      "Convert DOCX documents into clean, GitHub-ready Markdown files with formatting preserved.",
    href: "/tools/docx-to-readme",
    icon: FileText,
    category: "CONVERTER",
  },
  {
    title: "Split Large README",
    description:
      "Split lengthy Markdown documents into smaller, organized and manageable files.",
    href: "/tools/split-readme",
    icon: Scissors,
    category: "UTILITY",
  },
  {
    title: "README Builder",
    description:
      "Create professional GitHub README files using a structured and easy-to-use builder.",
    href: "/tools/readme-builder",
    icon: LayoutTemplate,
    category: "BUILDER",
    featured: true,
  },
  {
    title: "Markdown Table Generator",
    description:
      "Generate clean Markdown tables from your data with customizable alignment and formatting.",
    href: "/tools/table-generator",
    icon: Table2,
    category: "GENERATOR",
  },
  {
    title: "Mermaid Diagram Editor",
    description:
      "Create and edit flowcharts, diagrams and visual workflows using Mermaid syntax.",
    href: "/tools/mermaid-editor",
    icon: GitBranch,
    category: "EDITOR",
  },
  {
    title: "README Formatter",
    description:
      "Clean up Markdown formatting, organize headings and generate a table of contents.",
    href: "/tools/readme-formatter",
    icon: ListTree,
    category: "FORMATTER",
  },
];

export default function ToolGrid() {
  return (
    <section
      id="tools"
      className="border-b border-border bg-canvas px-5 py-20 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-6 bg-primary" />

              <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-primary-hover">
                THE TOOLKIT
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Everything you need,{" "}
              <span className="text-muted-foreground">
                in one place.
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Powerful tools to create, convert and manage your
              GitHub README files without leaving your browser.
            </p>
          </div>

          <span className="w-fit rounded-full border border-border bg-surface px-3 py-1.5 font-mono text-xs text-muted-foreground">
            06 TOOLS AVAILABLE
          </span>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {tools.map((tool) => (
            <ToolCard
              key={tool.href}
              title={tool.title}
              description={tool.description}
              href={tool.href}
              icon={tool.icon}
              category={tool.category}
              featured={tool.featured}
            />
          ))}

        </div>

        {/* Section Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">

          <p className="text-xs text-muted-foreground">
            More tools and improvements coming soon.
          </p>

          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-privacy" />

            <span className="font-mono text-[10px] text-privacy">
              ALL TOOLS RUN LOCALLY
            </span>
          </div>

        </div>

      </div>
    </section>
  );
}
