
"use client";

import {
  Settings2,
  Heading,
  FileText,
  List,
  Hash,
  RotateCcw,
  Scissors,
} from "lucide-react";

export type SplitMethod =
  | "heading"
  | "characters"
  | "words"
  | "lines";

export interface SplitSettings {
  splitMethod: SplitMethod;
  headingLevel: 1 | 2 | 3 | 4 | 5 | 6;
  maxCharacters: number;
  maxWords: number;
  maxLines: number;
  preserveHeadings: boolean;
  includeHeadingInParts: boolean;
  preserveCodeBlocks: boolean;
  preserveTables: boolean;
  addPartNumbers: boolean;
  outputFilePrefix: string;
}

interface SplitSettingsProps {
  settings: SplitSettings;
  onChange: (settings: SplitSettings) => void;
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
}

interface ToggleOptionProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const ToggleOption = ({
  label,
  description,
  checked,
  onChange,
  disabled,
}: ToggleOptionProps) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-border bg-canvas p-3 transition hover:border-[#484F58]">
    <div className="min-w-0">
      <p className="text-sm font-medium text-[#E6EDF3]">
        {label}
      </p>

      <p className="mt-1 text-xs leading-5 text-[#8B949E]">
        {description}
      </p>
    </div>

    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
      className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed"
    />
  </label>
);

export const DEFAULT_SPLIT_SETTINGS: SplitSettings = {
  splitMethod: "heading",
  headingLevel: 2,
  maxCharacters: 5000,
  maxWords: 1000,
  maxLines: 100,
  preserveHeadings: true,
  includeHeadingInParts: true,
  preserveCodeBlocks: true,
  preserveTables: true,
  addPartNumbers: true,
  outputFilePrefix: "README-part",
};

export default function SplitSettingsPanel({
  settings,
  onChange,
  onReset,
  disabled = false,
  className = "",
}: SplitSettingsProps) {
  const updateSetting = <K extends keyof SplitSettings>(
    key: K,
    value: SplitSettings[K]
  ) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  const numberInputClass =
    "w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-[#E6EDF3] outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Settings2 size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3]">
              Split Settings
            </h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Customize how your README is divided into files.
            </p>
          </div>
        </div>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            disabled={disabled}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#8B949E] transition hover:bg-canvas hover:text-[#E6EDF3] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={13} />
            Reset defaults
          </button>
        )}
      </div>

      <div className="space-y-5 p-5">
        {/* Split Method */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Scissors size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Split Method
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              {
                value: "heading",
                label: "By Headings",
                description: "Split README using Markdown heading levels.",
                icon: Heading,
              },
              {
                value: "characters",
                label: "By Characters",
                description: "Split after a specified character limit.",
                icon: Hash,
              },
              {
                value: "words",
                label: "By Words",
                description: "Divide content using a word limit.",
                icon: List,
              },
              {
                value: "lines",
                label: "By Lines",
                description: "Split content after a specified number of lines.",
                icon: FileText,
              },
            ].map((method) => {
              const Icon = method.icon;
              const selected = settings.splitMethod === method.value;

              return (
                <button
                  key={method.value}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    updateSetting(
                      "splitMethod",
                      method.value as SplitMethod
                    )
                  }
                  className={`rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selected
                      ? "border-primary bg-primary/10"
                      : "border-border bg-canvas hover:border-[#484F58]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      size={16}
                      className={
                        selected ? "text-primary" : "text-[#8B949E]"
                      }
                    />

                    <span className="text-sm font-medium text-[#E6EDF3]">
                      {method.label}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[#8B949E]">
                    {method.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Heading Configuration */}
        {settings.splitMethod === "heading" && (
          <div className="rounded-lg border border-border bg-canvas p-3">
            <label
              htmlFor="split-heading-level"
              className="mb-2 block text-xs font-medium text-[#E6EDF3]"
            >
              Split at heading level
            </label>

            <select
              id="split-heading-level"
              value={settings.headingLevel}
              disabled={disabled}
              onChange={(event) =>
                updateSetting(
                  "headingLevel",
                  Number(event.target.value) as SplitSettings["headingLevel"]
                )
              }
              className={numberInputClass}
            >
              <option value={1}>H1 - # Heading</option>
              <option value={2}>H2 - ## Heading</option>
              <option value={3}>H3 - ### Heading</option>
              <option value={4}>H4 - #### Heading</option>
              <option value={5}>H5 - ##### Heading</option>
              <option value={6}>H6 - ###### Heading</option>
            </select>

            <p className="mt-2 text-xs text-[#8B949E]">
              Each selected heading starts a new Markdown part.
            </p>
          </div>
        )}

        {/* Size Limits */}
        {settings.splitMethod !== "heading" && (
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Hash size={16} className="text-primary" />

              <h3 className="text-sm font-semibold text-[#E6EDF3]">
                Split Limit
              </h3>
            </div>

            {settings.splitMethod === "characters" && (
              <div>
                <label
                  htmlFor="split-max-characters"
                  className="mb-2 block text-xs font-medium text-[#E6EDF3]"
                >
                  Maximum characters per file
                </label>

                <input
                  id="split-max-characters"
                  type="number"
                  min={100}
                  max={1000000}
                  value={settings.maxCharacters}
                  disabled={disabled}
                  onChange={(event) =>
                    updateSetting(
                      "maxCharacters",
                      Math.max(100, Number(event.target.value) || 100)
                    )
                  }
                  className={numberInputClass}
                />
              </div>
            )}

            {settings.splitMethod === "words" && (
              <div>
                <label
                  htmlFor="split-max-words"
                  className="mb-2 block text-xs font-medium text-[#E6EDF3]"
                >
                  Maximum words per file
                </label>

                <input
                  id="split-max-words"
                  type="number"
                  min={10}
                  max={100000}
                  value={settings.maxWords}
                  disabled={disabled}
                  onChange={(event) =>
                    updateSetting(
                      "maxWords",
                      Math.max(10, Number(event.target.value) || 10)
                    )
                  }
                  className={numberInputClass}
                />
              </div>
            )}

            {settings.splitMethod === "lines" && (
              <div>
                <label
                  htmlFor="split-max-lines"
                  className="mb-2 block text-xs font-medium text-[#E6EDF3]"
                >
                  Maximum lines per file
                </label>

                <input
                  id="split-max-lines"
                  type="number"
                  min={5}
                  max={10000}
                  value={settings.maxLines}
                  disabled={disabled}
                  onChange={(event) =>
                    updateSetting(
                      "maxLines",
                      Math.max(5, Number(event.target.value) || 5)
                    )
                  }
                  className={numberInputClass}
                />
              </div>
            )}
          </div>
        )}

        {/* Content Preservation */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <FileText size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Content Preservation
            </h3>
          </div>

          <div className="space-y-3">
            <ToggleOption
              label="Preserve headings"
              description="Keep Markdown headings in their original structure."
              checked={settings.preserveHeadings}
              onChange={(value) =>
                updateSetting("preserveHeadings", value)
              }
              disabled={disabled}
            />

            <ToggleOption
              label="Include heading in each part"
              description="Keep the section heading with its corresponding content."
              checked={settings.includeHeadingInParts}
              onChange={(value) =>
                updateSetting("includeHeadingInParts", value)
              }
              disabled={disabled || !settings.preserveHeadings}
            />

            <ToggleOption
              label="Preserve code blocks"
              description="Avoid splitting fenced code blocks across multiple files."
              checked={settings.preserveCodeBlocks}
              onChange={(value) =>
                updateSetting("preserveCodeBlocks", value)
              }
              disabled={disabled}
            />

            <ToggleOption
              label="Preserve tables"
              description="Keep Markdown tables together whenever possible."
              checked={settings.preserveTables}
              onChange={(value) =>
                updateSetting("preserveTables", value)
              }
              disabled={disabled}
            />
          </div>
        </div>

        {/* Output Configuration */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <FilesIcon />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Output Configuration
            </h3>
          </div>

          <div className="space-y-3">
            <ToggleOption
              label="Add part numbers"
              description="Include sequential numbering in generated filenames."
              checked={settings.addPartNumbers}
              onChange={(value) =>
                updateSetting("addPartNumbers", value)
              }
              disabled={disabled}
            />

            <div className="rounded-lg border border-border bg-canvas p-3">
              <label
                htmlFor="split-file-prefix"
                className="mb-2 block text-xs font-medium text-[#E6EDF3]"
              >
                Output filename prefix
              </label>

              <input
                id="split-file-prefix"
                type="text"
                value={settings.outputFilePrefix}
                maxLength={50}
                disabled={disabled}
                onChange={(event) =>
                  updateSetting(
                    "outputFilePrefix",
                    event.target.value
                  )
                }
                placeholder="README-part"
                className={numberInputClass}
              />

              <p className="mt-2 text-xs text-[#8B949E]">
                Example: {settings.outputFilePrefix || "README-part"}
                {settings.addPartNumbers ? "-1.md" : ".md"}
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="rounded-lg border border-border bg-canvas px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Scissors size={14} className="text-privacy" />

            <p className="text-xs leading-5 text-[#8B949E]">
              Splitting happens locally in your browser. Your README
              content is never uploaded to a server.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FilesIcon() {
  return <FileText size={16} className="text-primary" />;
}
