"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Trash2,
  RotateCcw,
  FileText,
  Lock,
} from "lucide-react";

import type { ReadmeSection } from "@/config/readme-sections";

interface SectionEditorProps {
  section: ReadmeSection;
  content: string;
  onChange: (content: string) => void;
  onRemove?: (sectionId: string) => void;
  onReset?: (sectionId: string) => void;
  onMoveUp?: (sectionId: string) => void;
  onMoveDown?: (sectionId: string) => void;
  disabled?: boolean;
  className?: string;
}

export default function SectionEditor({
  section,
  content,
  onChange,
  onRemove,
  onReset,
  onMoveUp,
  onMoveDown,
  disabled = false,
  className = "",
}: SectionEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const lineCount = content.split("\n").length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface transition-colors ${
        isExpanded ? "border-primary/40" : ""
      } ${className}`}
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex shrink-0 items-center text-[#484F58]">
          <GripVertical size={18} />
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileText size={17} />
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((previous) => !previous)}
          aria-expanded={isExpanded}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-[#E6EDF3]">{section.title}</h3>

            {section.required && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#D29922]/20 bg-[#D29922]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#D29922]">
                <Lock size={10} />
                Required
              </span>
            )}
          </div>

          <p className="mt-0.5 truncate text-xs text-[#8B949E]">{section.description}</p>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onMoveUp?.(section.id)}
            disabled={disabled || !onMoveUp}
            aria-label={`Move ${section.title} up`}
            title="Move up"
            className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronUp size={16} />
          </button>

          <button
            type="button"
            onClick={() => onMoveDown?.(section.id)}
            disabled={disabled || !onMoveDown}
            aria-label={`Move ${section.title} down`}
            title="Move down"
            className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronDown size={16} />
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-label={isExpanded ? "Collapse section" : "Expand section"}
            className="rounded-md p-2 text-[#8B949E] transition hover:bg-border hover:text-[#E6EDF3]"
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(section.id)}
              disabled={disabled || section.required}
              aria-label={`Remove ${section.title}`}
              title={section.required ? "Required sections cannot be removed" : "Remove section"}
              className="rounded-md p-2 text-[#8B949E] transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Section Content Editor */}
      {isExpanded && (
        <div className="border-t border-border p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <label
              htmlFor={`section-content-${section.id}`}
              className="text-xs font-semibold text-[#8B949E]"
            >
              MARKDOWN CONTENT
            </label>

            {onReset && (
              <button
                type="button"
                onClick={() => onReset(section.id)}
                disabled={disabled}
                className="flex items-center gap-1.5 text-xs text-[#8B949E] transition hover:text-primary disabled:opacity-40"
              >
                <RotateCcw size={12} />
                Reset content
              </button>
            )}
          </div>

          <textarea
            id={`section-content-${section.id}`}
            value={content}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled}
            spellCheck={false}
            placeholder={`Write your ${section.title.toLowerCase()} content...`}
            rows={Math.min(Math.max(lineCount + 2, 5), 18)}
            className="min-h-32.5 w-full resize-y rounded-lg border border-border bg-canvas p-4 font-mono text-[13px] leading-6 text-[#E6EDF3] outline-none transition placeholder:text-[#484F58] focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B949E]">
            <span>
              {lineCount} lines · {wordCount} words
            </span>

            <span className="text-privacy">Markdown supported</span>
          </div>
        </div>
      )}
    </section>
  );
}
