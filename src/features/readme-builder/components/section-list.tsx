
"use client";

import { useState } from "react";
import {
  ListOrdered,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Trash2,
  FileText,
} from "lucide-react";

import type { ReadmeSection } from "@/config/readme-sections";
import SectionEditor from "./section-editor";

export interface ReadmeSectionItem {
  section: ReadmeSection;
  content: string;
}

interface SectionListProps {
  items: ReadmeSectionItem[];
  onChange: (items: ReadmeSectionItem[]) => void;
  disabled?: boolean;
  className?: string;
}

export default function SectionList({
  items,
  onChange,
  disabled = false,
  className = "",
}: SectionListProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleContentChange = (
    sectionId: string,
    content: string
  ) => {
    onChange(
      items.map((item) =>
        item.section.id === sectionId
          ? { ...item, content }
          : item
      )
    );
  };

  const handleRemove = (sectionId: string) => {
    const target = items.find(
      (item) => item.section.id === sectionId
    );

    if (!target || target.section.required) return;

    onChange(
      items.filter((item) => item.section.id !== sectionId)
    );
  };

  const moveSection = (
    sectionId: string,
    direction: "up" | "down"
  ) => {
    const currentIndex = items.findIndex(
      (item) => item.section.id === sectionId
    );

    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= items.length) return;

    const updatedItems = [...items];

    [updatedItems[currentIndex], updatedItems[targetIndex]] = [
      updatedItems[targetIndex],
      updatedItems[currentIndex],
    ];

    onChange(updatedItems);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    sectionId: string
  ) => {
    if (disabled) {
      event.preventDefault();
      return;
    }

    setDraggedId(sectionId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", sectionId);
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    sectionId: string
  ) => {
    event.preventDefault();

    if (!disabled && draggedId && draggedId !== sectionId) {
      setDragOverId(sectionId);
      event.dataTransfer.dropEffect = "move";
    }
  };

  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>,
    targetId: string
  ) => {
    event.preventDefault();

    const sourceId = draggedId;

    if (!sourceId || sourceId === targetId || disabled) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const sourceIndex = items.findIndex(
      (item) => item.section.id === sourceId
    );

    const targetIndex = items.findIndex(
      (item) => item.section.id === targetId
    );

    if (sourceIndex === -1 || targetIndex === -1) return;

    const updatedItems = [...items];
    const [movedItem] = updatedItems.splice(sourceIndex, 1);

    updatedItems.splice(targetIndex, 0, movedItem);

    onChange(updatedItems);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleReset = (sectionId: string) => {
    const item = items.find(
      (entry) => entry.section.id === sectionId
    );

    if (!item) return;

    handleContentChange(
      sectionId,
      item.section.defaultContent
    );
  };

  return (
    <section
      className={`rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ListOrdered size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">
              Your README Sections
            </h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Arrange and customize your sections.
            </p>
          </div>
        </div>

        <span className="rounded-md border border-border bg-canvas px-2.5 py-1 text-xs font-medium text-[#8B949E]">
          {items.length} sections
        </span>
      </div>

      {/* Section List */}
      <div className="space-y-3 p-5">
        {items.map((item, index) => {
          const sectionId = item.section.id;
          const isDragging = draggedId === sectionId;
          const isDragOver = dragOverId === sectionId;

          return (
            <div
              key={sectionId}
              draggable={!disabled}
              onDragStart={(event) =>
                handleDragStart(event, sectionId)
              }
              onDragOver={(event) =>
                handleDragOver(event, sectionId)
              }
              onDrop={(event) =>
                handleDrop(event, sectionId)
              }
              onDragEnd={handleDragEnd}
              className={`rounded-xl transition ${
                isDragging ? "opacity-40" : ""
              } ${
                isDragOver
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                  : ""
              }`}
            >
              {/* Ordering Toolbar */}
              <div className="mb-1 flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <GripVertical
                    size={16}
                    className="cursor-grab text-[#484F58]"
                  />

                  <span className="text-[11px] font-medium text-[#8B949E]">
                    SECTION {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(sectionId, "up")}
                    disabled={disabled || index === 0}
                    aria-label={`Move ${item.section.title} up`}
                    className="rounded-md p-1.5 text-[#8B949E] hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronUp size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveSection(sectionId, "down")}
                    disabled={disabled || index === items.length - 1}
                    aria-label={`Move ${item.section.title} down`}
                    className="rounded-md p-1.5 text-[#8B949E] hover:bg-border hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronDown size={15} />
                  </button>

                  {!item.section.required && (
                    <button
                      type="button"
                      onClick={() => handleRemove(sectionId)}
                      disabled={disabled}
                      aria-label={`Remove ${item.section.title}`}
                      className="rounded-md p-1.5 text-[#8B949E] hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Section Editor */}
              <SectionEditor
                section={item.section}
                content={item.content}
                onChange={(content) =>
                  handleContentChange(sectionId, content)
                }
                onRemove={handleRemove}
                onReset={handleReset}
                onMoveUp={() => moveSection(sectionId, "up")}
                onMoveDown={() => moveSection(sectionId, "down")}
                disabled={disabled}
              />
            </div>
          );
        })}

        {/* Empty State */}
        {items.length === 0 && (
          <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center">
            <FileText
              size={26}
              className="mx-auto mb-3 text-[#8B949E]"
            />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              No sections added yet
            </h3>

            <p className="mt-1 text-xs text-[#8B949E]">
              Choose sections from the Section Library to get started.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {items.length > 0 && (
        <div className="border-t border-border px-5 py-3">
          <p className="text-xs text-[#8B949E]">
            Drag sections to reorder them, or use the arrow controls.
          </p>
        </div>
      )}
    </section>
  );
}
