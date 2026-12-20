
import type { LucideIcon } from "lucide-react";

/**
 * Unique tool identifiers.
 */
export type ToolId =
  | "docx-to-readme"
  | "split-readme"
  | "readme-builder"
  | "table-generator"
  | "mermaid-editor"
  | "readme-formatter";

/**
 * Tool categories.
 */
export type ToolCategory =
  | "conversion"
  | "editing"
  | "generation"
  | "formatting"
  | "visualization";

/**
 * Tool availability status.
 */
export type ToolStatus =
  | "available"
  | "coming-soon"
  | "maintenance"
  | "disabled";

/**
 * Tool execution status.
 */
export type ToolExecutionStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

/**
 * Tool navigation configuration.
 */
export interface ToolNavigation {
  href: string;
  external?: boolean;
  openInNewTab?: boolean;
}

/**
 * Tool input configuration.
 */
export interface ToolInputConfig {
  acceptedExtensions?: string[];
  acceptedMimeTypes?: string[];
  maxFileSizeMB?: number;
  multiple?: boolean;
  required?: boolean;
}

/**
 * Tool output configuration.
 */
export interface ToolOutputConfig {
  formats: string[];
  defaultFormat?: string;
  fileName?: string;
  supportsDownload?: boolean;
  supportsClipboard?: boolean;
}

/**
 * Main tool configuration.
 */
export interface ToolConfig {
  id: ToolId;
  name: string;
  description: string;
  shortDescription?: string;
  category: ToolCategory;
  href: string;
  icon: LucideIcon;
  status: ToolStatus;
  featured?: boolean;
  popular?: boolean;
  badge?: string;
  keywords?: string[];
  input?: ToolInputConfig;
  output?: ToolOutputConfig;
  navigation?: ToolNavigation;
}

/**
 * Tool category configuration.
 */
export interface ToolCategoryConfig {
  id: ToolCategory;
  name: string;
  description?: string;
  icon?: LucideIcon;
  order?: number;
}

/**
 * Tool search options.
 */
export interface ToolSearchOptions {
  query?: string;
  category?: ToolCategory;
  status?: ToolStatus;
  featuredOnly?: boolean;
  popularOnly?: boolean;
  limit?: number;
}

/**
 * Tool search result.
 */
export interface ToolSearchResult {
  tools: ToolConfig[];
  total: number;
  query: string;
}

/**
 * Tool execution result.
 */
export interface ToolExecutionResult<T = unknown> {
  success: boolean;
  status: ToolExecutionStatus;
  data?: T;
  error?: string;
  executionTime?: number;
}

/**
 * Tool usage statistics.
 */
export interface ToolUsageStats {
  toolId: ToolId;
  usageCount: number;
  lastUsedAt: number | null;
  averageExecutionTime?: number;
}

/**
 * Tool card component props.
 */
export interface ToolCardProps {
  tool: ToolConfig;
  featured?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Tool search component props.
 */
export interface ToolSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Tool category filter props.
 */
export interface ToolCategoryFilterProps {
  categories: ToolCategoryConfig[];
  selectedCategory: ToolCategory | "all";
  onChange: (category: ToolCategory | "all") => void;
  className?: string;
}

/**
 * Tool status display labels.
 */
export const TOOL_STATUS_LABELS: Record<ToolStatus, string> = {
  available: "Available",
  "coming-soon": "Coming Soon",
  maintenance: "Under Maintenance",
  disabled: "Unavailable",
};

/**
 * Tool execution status labels.
 */
export const TOOL_EXECUTION_STATUS_LABELS: Record<
  ToolExecutionStatus,
  string
> = {
  idle: "Ready",
  loading: "Processing",
  success: "Completed",
  error: "Failed",
};

/**
 * Default tool search options.
 */
export const DEFAULT_TOOL_SEARCH_OPTIONS: ToolSearchOptions = {
  featuredOnly: false,
  popularOnly: false,
};

/**
 * Supported tool categories.
 */
export const TOOL_CATEGORIES: ToolCategoryConfig[] = [
  {
    id: "conversion",
    name: "Conversion",
    description: "Convert documents and files into Markdown.",
    order: 1,
  },
  {
    id: "editing",
    name: "Editing",
    description: "Create and edit README content.",
    order: 2,
  },
  {
    id: "generation",
    name: "Generation",
    description: "Generate Markdown tables and README files.",
    order: 3,
  },
  {
    id: "formatting",
    name: "Formatting",
    description: "Format and organize Markdown content.",
    order: 4,
  },
  {
    id: "visualization",
    name: "Visualization",
    description: "Create and preview Mermaid diagrams.",
    order: 5,
  },
];

/**
 * Find a tool by its identifier.
 */
export function getToolById(
  tools: ToolConfig[],
  id: ToolId
): ToolConfig | undefined {
  return tools.find((tool) => tool.id === id);
}

/**
 * Find a tool by its route.
 */
export function getToolByHref(
  tools: ToolConfig[],
  href: string
): ToolConfig | undefined {
  return tools.find((tool) => tool.href === href);
}

/**
 * Filter tools by category.
 */
export function getToolsByCategory(
  tools: ToolConfig[],
  category: ToolCategory
): ToolConfig[] {
  return tools.filter((tool) => tool.category === category);
}

/**
 * Get featured tools.
 */
export function getFeaturedTools(
  tools: ToolConfig[]
): ToolConfig[] {
  return tools.filter(
    (tool) => tool.featured && tool.status === "available"
  );
}

/**
 * Get popular tools.
 */
export function getPopularTools(
  tools: ToolConfig[]
): ToolConfig[] {
  return tools.filter(
    (tool) => tool.popular && tool.status === "available"
  );
}

/**
 * Search tools by name, description, and keywords.
 */
export function searchTools(
  tools: ToolConfig[],
  options: ToolSearchOptions = {}
): ToolConfig[] {
  const {
    query = "",
    category,
    status,
    featuredOnly = false,
    popularOnly = false,
    limit,
  } = options;

  const normalizedQuery = query.trim().toLowerCase();

  let results = tools.filter((tool) => {
    const matchesQuery =
      !normalizedQuery ||
      tool.name.toLowerCase().includes(normalizedQuery) ||
      tool.description.toLowerCase().includes(normalizedQuery) ||
      tool.keywords?.some((keyword) =>
        keyword.toLowerCase().includes(normalizedQuery)
      );

    const matchesCategory =
      !category || tool.category === category;

    const matchesStatus =
      !status || tool.status === status;

    const matchesFeatured =
      !featuredOnly || Boolean(tool.featured);

    const matchesPopular =
      !popularOnly || Boolean(tool.popular);

    return (
      matchesQuery &&
      matchesCategory &&
      matchesStatus &&
      matchesFeatured &&
      matchesPopular
    );
  });

  if (typeof limit === "number" && limit >= 0) {
    results = results.slice(0, limit);
  }

  return results;
}

/**
 * Check whether a tool is available.
 */
export function isToolAvailable(
  tool: ToolConfig
): boolean {
  return tool.status === "available";
}

/**
 * Get the display label for a tool category.
 */
export function getToolCategoryLabel(
  category: ToolCategory
): string {
  return (
    TOOL_CATEGORIES.find((item) => item.id === category)?.name ??
    category
  );
}
