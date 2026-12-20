
import {
  FileText,
  Scissors,
  WandSparkles,
  Table2,
  Workflow,
  FileCode2,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "Conversion"
  | "Editing"
  | "Generation"
  | "Formatting";

export interface ToolConfig {
  id: string;
  name: string;
  description: string;
  href: string;
  category: ToolCategory;
  icon: LucideIcon;
  featured?: boolean;
  isNew?: boolean;
  keywords: string[];
}

export const TOOLS: ToolConfig[] = [
  {
    id: "docx-to-readme",
    name: "DOCX to README",
    description:
      "Convert Word documents into clean, GitHub-ready Markdown files.",
    href: "/tools/docx-to-readme",
    category: "Conversion",
    icon: FileText,
    featured: true,
    keywords: ["docx", "word", "markdown", "convert", "document"],
  },
  {
    id: "split-readme",
    name: "Split README",
    description:
      "Split large Markdown files into smaller, organized sections.",
    href: "/tools/split-readme",
    category: "Editing",
    icon: Scissors,
    keywords: ["split", "markdown", "sections", "organize"],
  },
  {
    id: "readme-builder",
    name: "README Builder",
    description:
      "Build professional GitHub README files using customizable sections.",
    href: "/tools/readme-builder",
    category: "Generation",
    icon: WandSparkles,
    featured: true,
    keywords: ["builder", "generate", "github", "readme", "template"],
  },
  {
    id: "table-generator",
    name: "Markdown Table Generator",
    description:
      "Create and customize Markdown tables without writing syntax manually.",
    href: "/tools/table-generator",
    category: "Generation",
    icon: Table2,
    keywords: ["table", "markdown", "generator", "rows", "columns"],
  },
  {
    id: "mermaid-editor",
    name: "Mermaid Editor",
    description:
      "Create, edit, and preview Mermaid diagrams directly in your browser.",
    href: "/tools/mermaid-editor",
    category: "Generation",
    icon: Workflow,
    isNew: true,
    keywords: ["mermaid", "diagram", "flowchart", "sequence", "visualize"],
  },
  {
    id: "readme-formatter",
    name: "README Formatter",
    description:
      "Format and clean Markdown files with consistent GitHub-friendly styling.",
    href: "/tools/readme-formatter",
    category: "Formatting",
    icon: FileCode2,
    keywords: ["formatter", "format", "markdown", "clean", "prettify"],
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Conversion",
  "Editing",
  "Generation",
  "Formatting",
];

export const getToolById = (id: string): ToolConfig | undefined => {
  return TOOLS.find((tool) => tool.id === id);
};

export const getToolByHref = (href: string): ToolConfig | undefined => {
  return TOOLS.find((tool) => tool.href === href);
};

export const getToolsByCategory = (
  category: ToolCategory
): ToolConfig[] => {
  return TOOLS.filter((tool) => tool.category === category);
};

export const getFeaturedTools = (): ToolConfig[] => {
  return TOOLS.filter((tool) => tool.featured);
};

export const searchTools = (query: string): ToolConfig[] => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return TOOLS;
  }

  return TOOLS.filter((tool) => {
    const searchableContent = [
      tool.name,
      tool.description,
      tool.category,
      ...tool.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return searchableContent.includes(normalizedQuery);
  });
};
