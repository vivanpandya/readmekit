
/**
 * Supported file categories.
 */
export type FileCategory =
  | "document"
  | "image"
  | "markdown"
  | "spreadsheet"
  | "archive"
  | "text"
  | "other";

/**
 * Supported file processing status.
 */
export type FileStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "completed"
  | "error";

/**
 * Core file metadata.
 */
export interface FileMetadata {
  id: string;
  name: string;
  originalName: string;
  extension: string;
  mimeType: string;
  category: FileCategory;
  size: number;
  createdAt: number;
  updatedAt: number;
}

/**
 * Uploaded file representation.
 */
export interface UploadedFile extends FileMetadata {
  file: File;
  status: FileStatus;
  error?: string;
}

/**
 * File information without its binary content.
 */
export type FileInfo = Omit<UploadedFile, "file">;

/**
 * File upload constraints.
 */
export interface FileUploadConstraints {
  maxFileSizeMB: number;
  acceptedExtensions: string[];
  acceptedMimeTypes: string[];
  multiple: boolean;
}

/**
 * File validation result.
 */
export interface FileValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * File validation options.
 */
export interface FileValidationOptions {
  maxFileSizeMB?: number;
  acceptedExtensions?: string[];
  acceptedMimeTypes?: string[];
  allowEmptyFiles?: boolean;
}

/**
 * File reader options.
 */
export interface FileReadOptions {
  encoding?: "utf-8" | "ascii" | "base64";
  maxFileSizeMB?: number;
}

/**
 * File reading result.
 */
export interface FileReadResult<T = string> {
  success: boolean;
  content?: T;
  fileName: string;
  mimeType: string;
  size: number;
  error?: string;
}

/**
 * File download options.
 */
export interface FileDownloadOptions {
  fileName?: string;
  mimeType?: string;
  extension?: string;
  revokeDelay?: number;
}

/**
 * File download result.
 */
export interface FileDownloadResult {
  success: boolean;
  fileName: string;
  size: number;
  error?: string;
}

/**
 * File conversion options.
 */
export interface FileConversionOptions {
  outputFileName?: string;
  outputMimeType?: string;
  preserveOriginalName?: boolean;
}

/**
 * File conversion result.
 */
export interface FileConversionResult {
  success: boolean;
  originalFileName: string;
  outputFileName: string;
  blob?: Blob;
  size: number;
  error?: string;
}

/**
 * File filter options.
 */
export interface FileFilter {
  category?: FileCategory;
  extension?: string;
  mimeType?: string;
  search?: string;
  minSize?: number;
  maxSize?: number;
  createdAfter?: number;
  createdBefore?: number;
}

/**
 * File sorting options.
 */
export interface FileSortOptions {
  sortBy?: keyof FileMetadata;
  sortOrder?: "asc" | "desc";
}

/**
 * File list query options.
 */
export interface FileQueryOptions {
  filter?: FileFilter;
  sort?: FileSortOptions;
  limit?: number;
  offset?: number;
}

/**
 * File storage statistics.
 */
export interface FileStorageStats {
  totalFiles: number;
  totalSize: number;
  averageFileSize: number;
  categoryCounts: Record<FileCategory, number>;
}

/**
 * File upload progress.
 */
export interface FileUploadProgress {
  fileId: string;
  fileName: string;
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * File operation error.
 */
export interface FileOperationError {
  code: string;
  message: string;
  fileName?: string;
}

/**
 * Default file upload constraints.
 */
export const DEFAULT_FILE_UPLOAD_CONSTRAINTS: FileUploadConstraints = {
  maxFileSizeMB: 20,
  acceptedExtensions: [
    ".md",
    ".txt",
    ".docx",
    ".csv",
    ".tsv",
    ".html",
    ".json",
    ".png",
    ".jpg",
    ".jpeg",
    ".svg",
    ".webp",
  ],
  acceptedMimeTypes: [
    "text/plain",
    "text/markdown",
    "text/csv",
    "text/tab-separated-values",
    "text/html",
    "application/json",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/svg+xml",
    "image/webp",
  ],
  multiple: false,
};

/**
 * Supported file extensions.
 */
export const SUPPORTED_FILE_EXTENSIONS = [
  ".md",
  ".markdown",
  ".txt",
  ".docx",
  ".csv",
  ".tsv",
  ".html",
  ".json",
  ".png",
  ".jpg",
  ".jpeg",
  ".svg",
  ".webp",
  ".zip",
] as const;

/**
 * Default file size limit.
 */
export const DEFAULT_MAX_FILE_SIZE_MB = 20;

/**
 * Get file extension from filename.
 */
export function getFileExtension(fileName: string): string {
  const normalized = fileName.trim();
  const lastDot = normalized.lastIndexOf(".");

  if (lastDot <= 0 || lastDot === normalized.length - 1) {
    return "";
  }

  return normalized.slice(lastDot).toLowerCase();
}

/**
 * Get file size in megabytes.
 */
export function getFileSizeMB(size: number): number {
  if (!Number.isFinite(size) || size < 0) {
    return 0;
  }

  return Number((size / (1024 * 1024)).toFixed(2));
}

/**
 * Format file size for display.
 */
export function formatFileSize(size: number): string {
  if (!Number.isFinite(size) || size < 0) {
    return "0 B";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Determine the category of a file.
 */
export function getFileCategory(
  extension: string
): FileCategory {
  const normalized = extension
    .trim()
    .toLowerCase()
    .replace(/^\./, "");

  const categories: Record<string, FileCategory> = {
    md: "markdown",
    markdown: "markdown",
    txt: "text",
    docx: "document",
    pdf: "document",
    csv: "spreadsheet",
    tsv: "spreadsheet",
    xlsx: "spreadsheet",
    xls: "spreadsheet",
    png: "image",
    jpg: "image",
    jpeg: "image",
    gif: "image",
    svg: "image",
    webp: "image",
    avif: "image",
    zip: "archive",
    rar: "archive",
  };

  return categories[normalized] ?? "other";
}

/**
 * Check whether a file extension is supported.
 */
export function isSupportedFileExtension(
  extension: string
): boolean {
  const normalized = extension.startsWith(".")
    ? extension.toLowerCase()
    : `.${extension.toLowerCase()}`;

  return (SUPPORTED_FILE_EXTENSIONS as readonly string[]).includes(
    normalized
  );
}

/**
 * Check whether a file exceeds the configured size limit.
 */
export function isFileSizeValid(
  size: number,
  maxFileSizeMB = DEFAULT_MAX_FILE_SIZE_MB
): boolean {
  return (
    Number.isFinite(size) &&
    size >= 0 &&
    size <= maxFileSizeMB * 1024 * 1024
  );
}
