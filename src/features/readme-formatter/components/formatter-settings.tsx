
"use client";

import {
  Settings2,
  Heading,
  List,
  Table2,
  Code2,
  AlignLeft,
  Space,
  RotateCcw,
} from "lucide-react";

export interface FormatterSettings {
  normalizeHeadings: boolean;
  normalizeLists: boolean;
  normalizeTables: boolean;
  normalizeCodeBlocks: boolean;
  removeTrailingSpaces: boolean;
  normalizeBlankLines: boolean;
  ensureFinalNewline: boolean;
  headingStyle: "atx" | "setext";
  bulletStyle: "-" | "*" | "+";
}

interface FormatterSettingsProps {
  settings: FormatterSettings;
  onChange: (settings: FormatterSettings) => void;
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
}: ToggleOptionProps) => {
  return (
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
};

export const DEFAULT_FORMATTER_SETTINGS: FormatterSettings = {
  normalizeHeadings: true,
  normalizeLists: true,
  normalizeTables: true,
  normalizeCodeBlocks: true,
  removeTrailingSpaces: true,
  normalizeBlankLines: true,
  ensureFinalNewline: true,
  headingStyle: "atx",
  bulletStyle: "-",
};

export default function FormatterSettingsPanel({
  settings,
  onChange,
  onReset,
  disabled = false,
  className = "",
}: FormatterSettingsProps) {
  const updateSetting = <K extends keyof FormatterSettings>(
    key: K,
    value: FormatterSettings[K]
  ) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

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
              Formatting Settings
            </h2>

            <p className="mt-0.5 text-xs text-[#8B949E]">
              Customize how your Markdown gets formatted.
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
        {/* Heading Settings */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Heading size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Headings
            </h3>
          </div>

          <div className="space-y-3">
            <ToggleOption
              label="Normalize headings"
              description="Make heading levels consistent and remove unnecessary formatting."
              checked={settings.normalizeHeadings}
              onChange={(value) =>
                updateSetting("normalizeHeadings", value)
              }
              disabled={disabled}
            />

            <div className="rounded-lg border border-border bg-canvas p-3">
              <label className="mb-2 block text-xs font-medium text-[#E6EDF3]">
                Heading style
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => updateSetting("headingStyle", "atx")}
                  className={`rounded-md border px-3 py-2 text-left transition ${
                    settings.headingStyle === "atx"
                      ? "border-primary bg-primary/10 text-[#E6EDF3]"
                      : "border-border text-[#8B949E] hover:border-[#484F58]"
                  }`}
                >
                  <span className="block font-mono text-sm">
                    ## Heading
                  </span>

                  <span className="mt-1 block text-[11px]">
                    ATX style
                  </span>
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => updateSetting("headingStyle", "setext")}
                  className={`rounded-md border px-3 py-2 text-left transition ${
                    settings.headingStyle === "setext"
                      ? "border-primary bg-primary/10 text-[#E6EDF3]"
                      : "border-border text-[#8B949E] hover:border-[#484F58]"
                  }`}
                >
                  <span className="block font-mono text-sm">
                    Heading
                  </span>

                  <span className="mt-1 block text-[11px]">
                    Setext style
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* List Settings */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <List size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Lists
            </h3>
          </div>

          <div className="space-y-3">
            <ToggleOption
              label="Normalize lists"
              description="Keep list indentation and spacing consistent."
              checked={settings.normalizeLists}
              onChange={(value) =>
                updateSetting("normalizeLists", value)
              }
              disabled={disabled}
            />

            <div className="rounded-lg border border-border bg-canvas p-3">
              <label className="mb-2 block text-xs font-medium text-[#E6EDF3]">
                Unordered list bullet
              </label>

              <div className="grid grid-cols-3 gap-2">
                {(["-", "*", "+"] as const).map((bullet) => (
                  <button
                    key={bullet}
                    type="button"
                    disabled={disabled}
                    onClick={() => updateSetting("bulletStyle", bullet)}
                    className={`rounded-md border py-2 font-mono text-sm transition ${
                      settings.bulletStyle === bullet
                        ? "border-primary bg-primary/10 text-[#E6EDF3]"
                        : "border-border text-[#8B949E] hover:border-[#484F58]"
                    }`}
                  >
                    {bullet} Item
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tables */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Table2 size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Tables
            </h3>
          </div>

          <ToggleOption
            label="Normalize tables"
            description="Standardize table spacing, separators and alignment formatting."
            checked={settings.normalizeTables}
            onChange={(value) =>
              updateSetting("normalizeTables", value)
            }
            disabled={disabled}
          />
        </div>

        {/* Code Blocks */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Code2 size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Code Blocks
            </h3>
          </div>

          <ToggleOption
            label="Normalize code blocks"
            description="Standardize fenced code blocks and preserve language identifiers."
            checked={settings.normalizeCodeBlocks}
            onChange={(value) =>
              updateSetting("normalizeCodeBlocks", value)
            }
            disabled={disabled}
          />
        </div>

        {/* Spacing */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Space size={16} className="text-primary" />

            <h3 className="text-sm font-semibold text-[#E6EDF3]">
              Spacing & Cleanup
            </h3>
          </div>

          <div className="space-y-3">
            <ToggleOption
              label="Remove trailing spaces"
              description="Remove unnecessary spaces at the end of lines."
              checked={settings.removeTrailingSpaces}
              onChange={(value) =>
                updateSetting("removeTrailingSpaces", value)
              }
              disabled={disabled}
            />

            <ToggleOption
              label="Normalize blank lines"
              description="Remove excessive empty lines and maintain consistent spacing."
              checked={settings.normalizeBlankLines}
              onChange={(value) =>
                updateSetting("normalizeBlankLines", value)
              }
              disabled={disabled}
            />

            <ToggleOption
              label="Ensure final newline"
              description="Add a newline at the end of the Markdown file."
              checked={settings.ensureFinalNewline}
              onChange={(value) =>
                updateSetting("ensureFinalNewline", value)
              }
              disabled={disabled}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="rounded-lg border border-border bg-canvas px-3 py-2.5">
          <div className="flex items-center gap-2">
            <AlignLeft size={14} className="text-privacy" />

            <p className="text-xs leading-5 text-[#8B949E]">
              Your settings are applied locally in your browser.
              No README content is uploaded to a server.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
