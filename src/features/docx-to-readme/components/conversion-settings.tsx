"use client";

import {
  Settings2,
  Image as ImageIcon,
  Table2,
  Heading,
  List,
  Code2,
  FileText,
} from "lucide-react";

export type HeadingStyle = "atx" | "setext";
export type ImageHandling = "keep" | "placeholder" | "remove";
export type ListStyle = "preserve" | "normalize";

export interface ConversionSettings {
  preserveFormatting: boolean;
  includeImages: boolean;
  convertTables: boolean;
  preserveLinks: boolean;
  preserveLists: boolean;
  headingStyle: HeadingStyle;
  imageHandling: ImageHandling;
  listStyle: ListStyle;
}

export interface ConversionSettingsProps {
  settings: ConversionSettings;
  onChange: (settings: ConversionSettings) => void;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_SETTINGS: ConversionSettings = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx",
  imageHandling: "keep",
  listStyle: "preserve",
};

export default function ConversionSettings({
  settings = DEFAULT_SETTINGS,
  onChange,
  disabled = false,
  className = "",
}: ConversionSettingsProps) {
  const updateSetting = <K extends keyof ConversionSettings>(
    key: K,
    value: ConversionSettings[K]
  ) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  const toggleOptions = [
    {
      key: "preserveFormatting" as const,
      label: "Preserve formatting",
      description: "Keep bold, italic, and other text formatting.",
      icon: FileText,
    },
    {
      key: "includeImages" as const,
      label: "Include images",
      description: "Extract and include images from the document.",
      icon: ImageIcon,
    },
    {
      key: "convertTables" as const,
      label: "Convert tables",
      description: "Convert Word tables into Markdown tables.",
      icon: Table2,
    },
    {
      key: "preserveLinks" as const,
      label: "Preserve hyperlinks",
      description: "Keep clickable links in the generated Markdown.",
      icon: Code2,
    },
    {
      key: "preserveLists" as const,
      label: "Preserve lists",
      description: "Retain ordered and unordered list structures.",
      icon: List,
    },
  ];

  return (
    <section
      className={`rounded-xl border border-border bg-surface ${className}`}
      aria-labelledby="conversion-settings-title"
    >
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Settings2 size={18} />
        </div>

        <div>
          <h2 id="conversion-settings-title" className="text-sm font-semibold text-[#E6EDF3]">
            Conversion Settings
          </h2>
          <p className="mt-0.5 text-xs text-[#8B949E]">
            Customize how your DOCX file is converted.
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
            Content Options
          </h3>

          <div className="space-y-4">
            {toggleOptions.map((option) => {
              const Icon = option.icon;

              return (
                <label
                  key={option.key}
                  className={`flex items-center justify-between gap-4 ${
                    disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Icon size={17} className="mt-0.5 shrink-0 text-[#8B949E]" />

                    <div>
                      <p className="text-sm font-medium text-[#E6EDF3]">{option.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#8B949E]">
                        {option.description}
                      </p>
                    </div>
                  </div>

                  <input
                    type="checkbox"
                    checked={settings[option.key]}
                    disabled={disabled}
                    onChange={(event) => updateSetting(option.key, event.target.checked)}
                    className="h-4 w-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <div className="border-t border-border" />

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#8B949E]">
            Markdown Formatting
          </h3>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="heading-style"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E6EDF3]"
              >
                <Heading size={16} className="text-[#8B949E]" />
                Heading Style
              </label>

              <select
                id="heading-style"
                value={settings.headingStyle}
                disabled={disabled}
                onChange={(event) =>
                  updateSetting("headingStyle", event.target.value as HeadingStyle)
                }
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-[#E6EDF3] outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="atx">ATX (# Heading)</option>
                <option value="setext">Setext (Underlined Heading)</option>
              </select>
              <p className="mt-1.5 text-xs text-[#8B949E]">
                Choose how headings are represented in Markdown.
              </p>
            </div>

            <div>
              <label
                htmlFor="image-handling"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E6EDF3]"
              >
                <ImageIcon size={16} className="text-[#8B949E]" />
                Image Handling
              </label>

              <select
                id="image-handling"
                value={settings.imageHandling}
                disabled={disabled || !settings.includeImages}
                onChange={(event) =>
                  updateSetting("imageHandling", event.target.value as ImageHandling)
                }
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-[#E6EDF3] outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="keep">Extract and keep images</option>
                <option value="placeholder">Insert image placeholders</option>
                <option value="remove">Remove images</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="list-style"
                className="mb-2 flex items-center gap-2 text-sm font-medium text-[#E6EDF3]"
              >
                <List size={16} className="text-[#8B949E]" />
                List Formatting
              </label>

              <select
                id="list-style"
                value={settings.listStyle}
                disabled={disabled || !settings.preserveLists}
                onChange={(event) => updateSetting("listStyle", event.target.value as ListStyle)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-[#E6EDF3] outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="preserve">Preserve original structure</option>
                <option value="normalize">Normalize list formatting</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-5 py-3">
        <p className="text-xs text-[#8B949E]">
          <span className="font-medium text-privacy">Privacy first:</span> All conversion settings
          are applied locally in your browser.
        </p>
      </div>
    </section>
  );
}
