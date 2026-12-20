
"use client";

import {
  Check,
  FileText,
  Plus,
  Lock,
  GripVertical,
} from "lucide-react";

import type { ReadmeSection } from "@/config/readme-sections";

interface SectionItemProps {
  section: ReadmeSection;
  selected?: boolean;
  onToggle: (sectionId: string) => void;
  disabled?: boolean;
  showCategory?: boolean;
  showDescription?: boolean;
  className?: string;
}

export default function SectionItem({
  section,
  selected = false,
  onToggle,
  disabled = false,
  showCategory = true,
  showDescription = true,
  className = "",
}: SectionItemProps) {
  const handleToggle = () => {
    if (disabled || section.required) return;
    onToggle(section.id);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={disabled || section.required}
      aria-pressed={selected}
      aria-label={`${selected ? "Remove" : "Add"} ${section.title} section`}
      className={`group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
        selected
          ? "border-primary/50 bg-primary/10"
          : "border-border bg-surface hover:border-[#8B949E] hover:bg-[#1C2128]"
      } ${
        disabled || section.required
          ? "cursor-default"
          : "cursor-pointer"
      } ${className}`}
    >
      {/* Drag Handle / Icon */}
      <div className="flex shrink-0 items-center gap-2 pt-1">
        <GripVertical
          size={15}
          className="text-[#484F58] transition group-hover:text-[#8B949E]"
        />

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
            selected
              ? "bg-primary/15 text-primary"
              : "bg-canvas text-[#8B949E]"
          }`}
        >
          <FileText size={17} />
        </div>
      </div>

      {/* Section Details */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-[#E6EDF3]">
            {section.title}
          </h3>

          {section.required && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#D29922]/20 bg-[#D29922]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#D29922]">
              <Lock size={10} />
              Required
            </span>
          )}
        </div>

        {showDescription && (
          <p className="mt-1 text-xs leading-5 text-[#8B949E]">
            {section.description}
          </p>
        )}

        {showCategory && (
          <span className="mt-2 inline-flex rounded-md border border-border bg-canvas px-2 py-1 text-[10px] font-medium text-[#8B949E]">
            {section.category}
          </span>
        )}
      </div>

      {/* Selection Indicator */}
      <div
        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
          selected
            ? "border-primary bg-primary text-white"
            : "border-[#484F58] bg-transparent text-[#8B949E] group-hover:border-primary"
        }`}
      >
        {selected ? <Check size={14} /> : <Plus size={14} />}
      </div>
    </button>
  );
}
