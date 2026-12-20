
/* =========================================
   Split Method Types
========================================= */

export type SplitMethod =
  | "heading"
  | "characters"
  | "words"
  | "lines";

/* =========================================
   Split Settings Types
========================================= */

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

/* =========================================
   Split Result Types
========================================= */

export interface SplitResultItem {
  id: string;
  name: string;
  content: string;
  description?: string;
}

/* =========================================
   Split Status Types
========================================= */

export type MarkdownSplitStatus =
  | "idle"
  | "splitting"
  | "completed"
  | "error";

/* =========================================
   Component Props
========================================= */

export interface SplitSettingsProps {
  settings: SplitSettings;
  onChange: (settings: SplitSettings) => void;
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

export interface SplitResultsProps {
  results: SplitResultItem[];
  originalFileName?: string;
  onReset?: () => void;
  className?: string;
}

/* =========================================
   Hook Return Type
========================================= */

export interface UseMarkdownSplitReturn {
  status: MarkdownSplitStatus;
  results: SplitResultItem[];
  error: string | null;

  splitMarkdown: (
    content: string,
    settings?: SplitSettings
  ) => SplitResultItem[];

  split: (
    content: string,
    settings?: SplitSettings
  ) => void;

  resetSplit: () => void;
}

/* =========================================
   Default Configuration
========================================= */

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

/* =========================================
   Split Constants
========================================= */

export const SPLIT_DEFAULT_FILENAME = "README";

export const SPLIT_OUTPUT_EXTENSION = ".md";

export const SPLIT_MAX_FILENAME_LENGTH = 50;

export const SPLIT_MIN_CHARACTERS = 100;

export const SPLIT_MIN_WORDS = 10;

export const SPLIT_MIN_LINES = 5;
