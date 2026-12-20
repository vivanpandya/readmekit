
/* =========================================
   Formatter Settings Types
========================================= */

export type HeadingStyle = "atx" | "setext";

export type BulletStyle = "-" | "*" | "+";

export interface FormatterSettings {
  normalizeHeadings: boolean;
  normalizeLists: boolean;
  normalizeTables: boolean;
  normalizeCodeBlocks: boolean;
  removeTrailingSpaces: boolean;
  normalizeBlankLines: boolean;
  ensureFinalNewline: boolean;
  headingStyle: HeadingStyle;
  bulletStyle: BulletStyle;
}

/* =========================================
   Formatter Status & Result Types
========================================= */

export type FormatterStatus =
  | "idle"
  | "formatting"
  | "completed"
  | "error";

export interface FormatterResult {
  originalContent: string;
  formattedContent: string;
  changed: boolean;
}

/* =========================================
   Component Props
========================================= */

export interface FormatterSettingsProps {
  settings: FormatterSettings;
  onChange: (settings: FormatterSettings) => void;
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
}

export interface ToggleOptionProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export interface FormatterResultsProps {
  originalContent: string;
  formattedContent: string;
  fileName?: string;
  onReset?: () => void;
  className?: string;
}

/* =========================================
   Hook Return Type
========================================= */

export interface UseReadmeFormatterReturn {
  status: FormatterStatus;
  result: FormatterResult | null;
  error: string | null;

  formatMarkdown: (
    content: string,
    settings?: FormatterSettings
  ) => string;

  format: (
    content: string,
    settings?: FormatterSettings
  ) => void;

  resetFormatter: () => void;
}

/* =========================================
   Default Configuration
========================================= */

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

/* =========================================
   Formatter Constants
========================================= */

export const FORMATTER_DEFAULT_FILENAME = "README.md";

export const FORMATTER_SUPPORTED_EXTENSION = ".md";

export const FORMATTER_MAX_FILE_SIZE_MB = 20;
