
"use client";

import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Columns3,
  RotateCcw,
} from "lucide-react";

export type ColumnAlignment = "left" | "center" | "right";

interface AlignmentControlsProps {
  columnCount: number;
  alignments: ColumnAlignment[];
  onChange: (alignments: ColumnAlignment[]) => void;
  disabled?: boolean;
  className?: string;
}

const ALIGNMENT_OPTIONS = [
  {
    value: "left",
    label: "Left",
    icon: AlignLeft,
  },
  {
    value: "center",
    label: "Center",
    icon: AlignCenter,
  },
  {
    value: "right",
    label: "Right",
    icon: AlignRight,
  },
] as const;

export default function AlignmentControls({
  columnCount,
  alignments,
  onChange,
  disabled = false,
  className = "",
}: AlignmentControlsProps) {
  const getAlignment = (index: number): ColumnAlignment =>
    alignments[index] ?? "left";

  const updateAlignment = (
    index: number,
    alignment: ColumnAlignment
  ) => {
    const updatedAlignments = Array.from(
      { length: columnCount },
      (_, columnIndex) => getAlignment(columnIndex)
    );

    updatedAlignments[index] = alignment;
    onChange(updatedAlignments);
  };

  const applyToAll = (alignment: ColumnAlignment) => {
    onChange(
      Array.from({ length: columnCount }, () => alignment)
    );
  };

  const resetAlignments = () => {
    onChange(
      Array.from({ length: columnCount }, () => "left" as const)
    );
  };

  if (columnCount <= 0) {
    return null;
  }

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Columns3 size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">
              Column Alignment
            </h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Customize the alignment of each table column.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAlignments}
          disabled={disabled}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#8B949E] transition hover:bg-canvas hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={13} />
          Reset
        </button>
      </div>

      <div className="space-y-4 p-5">
        {/* Apply to All */}
        <div>
          <p className="mb-2 text-xs font-medium text-[#E6EDF3]">
            Apply alignment to all columns
          </p>

          <div className="grid grid-cols-3 gap-2">
            {ALIGNMENT_OPTIONS.map((option) => {
              const Icon = option.icon;

              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => applyToAll(option.value)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-border bg-canvas px-3 py-2 text-xs font-medium text-[#8B949E] transition hover:border-primary hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon size={15} />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Individual Column Alignment */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium text-[#E6EDF3]">
              Individual column alignment
            </p>

            <span className="text-[11px] text-[#8B949E]">
              {columnCount} columns
            </span>
          </div>

          <div className="space-y-2">
            {Array.from({ length: columnCount }, (_, index) => {
              const currentAlignment = getAlignment(index);

              return (
                <div
                  key={index}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-canvas p-3"
                >
                  <div>
                    <p className="text-xs font-medium text-[#E6EDF3]">
                      Column {index + 1}
                    </p>

                    <p className="mt-1 text-[11px] text-[#8B949E]">
                      {currentAlignment.charAt(0).toUpperCase() +
                        currentAlignment.slice(1)}{" "}
                      aligned
                    </p>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-1">
                    {ALIGNMENT_OPTIONS.map((option) => {
                      const Icon = option.icon;

                      const isActive =
                        currentAlignment === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            updateAlignment(index, option.value)
                          }
                          title={`${option.label} alignment`}
                          aria-label={`${option.label} alignment for column ${index + 1}`}
                          aria-pressed={isActive}
                          className={`rounded-md p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            isActive
                              ? "bg-primary text-white"
                              : "text-[#8B949E] hover:bg-border hover:text-[#E6EDF3]"
                          }`}
                        >
                          <Icon size={15} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info */}
        <div className="rounded-lg border border-border bg-canvas px-3 py-2.5">
          <p className="text-xs leading-5 text-[#8B949E]">
            <span className="font-medium text-[#E6EDF3]">
              Markdown alignment:
            </span>{" "}
            Left, center and right alignment are represented using
            Markdown table separator syntax.
          </p>
        </div>
      </div>
    </section>
  );
}
