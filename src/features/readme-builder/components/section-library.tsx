"use client";

import { useMemo, useState } from "react";
import { Search, Library, ChevronDown, FileText, CheckCheck, RotateCcw } from "lucide-react";

import {
  README_SECTIONS,
  README_SECTION_CATEGORIES,
  type ReadmeSection,
  type ReadmeSectionCategory,
} from "@/config/readme-sections";

import SectionItem from "./section-item";

interface SectionLibraryProps {
  selectedSectionIds: string[];
  onSelectionChange: (sectionIds: string[]) => void;
  disabled?: boolean;
  className?: string;
}

export default function SectionLibrary({
  selectedSectionIds,
  onSelectionChange,
  disabled = false,
  className = "",
}: SectionLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ReadmeSectionCategory | "All">("All");
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return README_SECTIONS.filter((section) => {
      const matchesCategory = activeCategory === "All" || section.category === activeCategory;

      const matchesSearch =
        !query ||
        section.title.toLowerCase().includes(query) ||
        section.description.toLowerCase().includes(query) ||
        section.category.toLowerCase().includes(query);

      const matchesSelected = !showSelectedOnly || selectedSectionIds.includes(section.id);

      return matchesCategory && matchesSearch && matchesSelected;
    });
  }, [searchQuery, activeCategory, showSelectedOnly, selectedSectionIds]);

  const handleToggle = (sectionId: string) => {
    if (disabled) return;

    const section = README_SECTIONS.find((item) => item.id === sectionId);

    if (!section || section.required) return;

    const isSelected = selectedSectionIds.includes(sectionId);

    const updatedIds = isSelected
      ? selectedSectionIds.filter((id) => id !== sectionId)
      : [...selectedSectionIds, sectionId];

    onSelectionChange(updatedIds);
  };

  const handleSelectAll = () => {
    const visibleIds = filteredSections
      .filter((section) => !section.required)
      .map((section) => section.id);

    const updatedIds = Array.from(new Set([...selectedSectionIds, ...visibleIds]));

    onSelectionChange(updatedIds);
  };

  const handleClearOptional = () => {
    const requiredIds = selectedSectionIds.filter((id) =>
      README_SECTIONS.some((section) => section.id === id && section.required)
    );

    onSelectionChange(requiredIds);
  };

  const selectedCount = selectedSectionIds.length;
  const totalCount = README_SECTIONS.length;

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      aria-label="README section library"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Library size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">Section Library</h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">Choose sections for your README.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((previous) => !previous)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Collapse library" : "Expand library"}
          className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3]"
        >
          <ChevronDown
            size={17}
            className={`transition-transform ${isExpanded ? "" : "-rotate-90"}`}
          />
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 p-5">
          {/* Selection Summary */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-primary" />

              <span className="text-xs text-[#8B949E]">Selected sections</span>
            </div>

            <span className="text-sm font-semibold tabular-nums text-[#E6EDF3]">
              {selectedCount} / {totalCount}
            </span>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B949E]" />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search README sections..."
              disabled={disabled}
              aria-label="Search README sections"
              className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-9 pr-3 text-sm text-[#E6EDF3] outline-none placeholder:text-[#8B949E] focus:border-primary disabled:opacity-50"
            />
          </div>

          {/* Category Filters */}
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

            {README_SECTION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                disabled={disabled}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  activeCategory === category
                    ? "bg-primary text-white"
                    : "border border-border bg-canvas text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Selection Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowSelectedOnly((previous) => !previous)}
              disabled={disabled}
              aria-pressed={showSelectedOnly}
              className={`rounded-md px-2.5 py-1.5 text-xs transition ${
                showSelectedOnly
                  ? "bg-primary/10 text-primary"
                  : "text-[#8B949E] hover:text-[#E6EDF3]"
              }`}
            >
              {showSelectedOnly ? "Show all sections" : "Show selected only"}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClearOptional}
                disabled={disabled || selectedCount === 0}
                className="flex items-center gap-1.5 text-xs text-[#8B949E] transition hover:text-red-400 disabled:opacity-40"
              >
                <RotateCcw size={12} />
                Clear optional
              </button>

              <button
                type="button"
                onClick={handleSelectAll}
                disabled={disabled || filteredSections.length === 0}
                className="flex items-center gap-1.5 text-xs font-medium text-primary transition hover:text-[#79B8FF] disabled:opacity-40"
              >
                <CheckCheck size={13} />
                Select all
              </button>
            </div>
          </div>

          {/* Section List */}
          <div className="space-y-2">
            {filteredSections.map((section: ReadmeSection) => (
              <SectionItem
                key={section.id}
                section={section}
                selected={selectedSectionIds.includes(section.id)}
                onToggle={handleToggle}
                disabled={disabled}
              />
            ))}
          </div>

          {/* Empty State */}
          {filteredSections.length === 0 && (
            <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
              <Search size={22} className="mx-auto mb-2 text-[#8B949E]" />

              <p className="text-sm font-medium text-[#E6EDF3]">No sections found</p>

              <p className="mt-1 text-xs text-[#8B949E]">Try another search or category.</p>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                  setShowSelectedOnly(false);
                }}
                className="mt-3 text-xs font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-border pt-3">
            <p className="text-xs text-[#8B949E]">
              {filteredSections.length} sections displayed · {selectedCount} selected
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
