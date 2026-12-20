
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Workflow,
  GitBranch,
  Network,
  Database,
  Activity,
  CalendarDays,
  ChartPie,
  Code2,
  Check,
  ChevronDown,
  LayoutTemplate,
} from "lucide-react";

import {
  MERMAID_TEMPLATES,
  MERMAID_TEMPLATE_CATEGORIES,
  type MermaidTemplate,
  type MermaidTemplateCategory,
} from "@/config/mermaid-templates";

interface DiagramTemplatesProps {
  onSelect: (template: MermaidTemplate) => void;
  selectedTemplateId?: string;
  disabled?: boolean;
  className?: string;
}

const CATEGORY_ICONS: Record<
  MermaidTemplateCategory,
  typeof Workflow
> = {
  Flowchart: Workflow,
  Sequence: Network,
  Class: Code2,
  "Entity Relationship": Database,
  State: Activity,
  Gantt: CalendarDays,
  Pie: ChartPie,
  Git: GitBranch,
};

export default function DiagramTemplates({
  onSelect,
  selectedTemplateId,
  disabled = false,
  className = "",
}: DiagramTemplatesProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    MermaidTemplateCategory | "All"
  >("All");
  const [selectedId, setSelectedId] = useState<string | undefined>(
    selectedTemplateId
  );
  const [isExpanded, setIsExpanded] = useState(true);

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return MERMAID_TEMPLATES.filter((template) => {
      const matchesCategory =
        activeCategory === "All" ||
        template.category === activeCategory;

      const matchesSearch =
        !query ||
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory]);

  const handleSelect = (template: MermaidTemplate) => {
    if (disabled) return;

    setSelectedId(template.id);
    onSelect(template);
  };

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      aria-label="Mermaid diagram templates"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LayoutTemplate size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">
              Diagram Templates
            </h2>
            <p className="mt-0.5 text-xs text-[#8B949E]">
              Start with a ready-made diagram.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((previous) => !previous)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Collapse templates" : "Expand templates"}
          className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3]"
        >
          <ChevronDown
            size={17}
            className={`transition-transform ${
              isExpanded ? "" : "-rotate-90"
            }`}
          />
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 p-5">
          {/* Search */}
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B949E]"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search diagram templates..."
              disabled={disabled}
              aria-label="Search diagram templates"
              className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-9 pr-3 text-sm text-[#E6EDF3] outline-none placeholder:text-[#8B949E] focus:border-primary disabled:opacity-50"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              disabled={disabled}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
                activeCategory === "All"
                  ? "bg-primary text-white"
                  : "border border-border bg-canvas text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              All
            </button>

            {MERMAID_TEMPLATE_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  disabled={disabled}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    activeCategory === category
                      ? "bg-primary text-white"
                      : "border border-border bg-canvas text-[#8B949E] hover:text-[#E6EDF3]"
                  }`}
                >
                  <Icon size={13} />
                  {category}
                </button>
              );
            })}
          </div>

          {/* Template Grid */}
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredTemplates.map((template) => {
              const Icon = CATEGORY_ICONS[template.category];
              const isSelected = selectedId === template.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleSelect(template)}
                  disabled={disabled}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col items-start rounded-lg border p-4 text-left transition ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-border bg-canvas hover:border-[#8B949E]"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <div className="mb-3 flex w-full items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-[#8B949E] group-hover:text-primary">
                      <Icon size={18} />
                    </div>

                    {isSelected && (
                      <span className="flex items-center gap-1 text-xs font-medium text-primary">
                        <Check size={14} />
                        Selected
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-[#E6EDF3]">
                    {template.name}
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-[#8B949E]">
                    {template.description}
                  </p>

                  <span className="mt-3 rounded-md border border-border bg-surface px-2 py-1 text-[10px] font-medium text-[#8B949E]">
                    {template.category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredTemplates.length === 0 && (
            <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
              <Search
                size={22}
                className="mx-auto mb-2 text-[#8B949E]"
              />

              <p className="text-sm font-medium text-[#E6EDF3]">
                No templates found
              </p>

              <p className="mt-1 text-xs text-[#8B949E]">
                Try another search or category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="mt-3 text-xs font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}

          <p className="text-xs text-[#8B949E]">
            Showing {filteredTemplates.length} of{" "}
            {MERMAID_TEMPLATES.length} templates
          </p>
        </div>
      )}
    </section>
  );
}
