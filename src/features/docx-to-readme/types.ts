
/* =========================================
   DOCX TO README - SHARED TYPES
========================================= */

// -----------------------------------------
// Conversion Settings
// -----------------------------------------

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

// -----------------------------------------
// Conversion Status
// -----------------------------------------

export type ConversionStatus =
  | "idle"
  | "converting"
  | "completed"
  | "error";

// -----------------------------------------
// Extracted Images
// -----------------------------------------

export interface ConvertedImage {
  filename: string;
  blob: Blob;
  contentType: string;
}

// -----------------------------------------
// Conversion Result
// -----------------------------------------

export interface DocxConversionResult {
  markdown: string;
  images: ConvertedImage[];
  warnings: string[];
}

// -----------------------------------------
// Upload Component
// -----------------------------------------

export interface DocxUploadProps {
  file: File | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  disabled?: boolean;
  maxSizeMB?: number;
  className?: string;
}

// -----------------------------------------
// Conversion Settings Component
// -----------------------------------------

export interface ConversionSettingsProps {
  settings: ConversionSettings;
  onChange: (settings: ConversionSettings) => void;
  disabled?: boolean;
  className?: string;
}

// -----------------------------------------
// Conversion Hook
// -----------------------------------------

export interface UseDocxConversionReturn {
  status: ConversionStatus;
  result: DocxConversionResult | null;
  error: string | null;

  convertDocx: (
    file: File,
    settings: ConversionSettings
  ) => Promise<DocxConversionResult | null>;

  resetConversion: () => void;
}

// -----------------------------------------
// Feature Constants
// -----------------------------------------

export const DOCX_MAX_FILE_SIZE_MB = 20;

export const DOCX_ACCEPTED_EXTENSION = ".docx";

export const DOCX_OUTPUT_FILENAME = "README.md";

export const DEFAULT_CONVERSION_SETTINGS: ConversionSettings = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx",
  imageHandling: "keep",
  listStyle: "preserve",
};
