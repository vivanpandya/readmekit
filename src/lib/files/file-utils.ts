
export interface FileMetadata {
  name: string;
  extension: string;
  baseName: string;
  size: number;
  formattedSize: string;
  mimeType: string;
  lastModified: number;
  lastModifiedDate: Date;
}

export interface FileExtensionInfo {
  extension: string;
  mimeType: string;
  description: string;
}

const MIME_TYPE_MAP: Record<string, string> = {
  txt: "text/plain",
  md: "text/markdown",
  markdown: "text/markdown",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  html: "text/html",
  htm: "text/html",
  json: "application/json",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  zip: "application/zip",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  xml: "application/xml",
  js: "text/javascript",
  ts: "text/typescript",
  css: "text/css",
};

const FILE_DESCRIPTIONS: Record<string, string> = {
  txt: "Plain text file",
  md: "Markdown document",
  markdown: "Markdown document",
  csv: "Comma-separated values",
  tsv: "Tab-separated values",
  html: "HTML document",
  htm: "HTML document",
  json: "JSON data file",
  docx: "Microsoft Word document",
  pdf: "PDF document",
  zip: "ZIP archive",
  svg: "Scalable Vector Graphics",
  png: "PNG image",
  jpg: "JPEG image",
  jpeg: "JPEG image",
  gif: "GIF image",
  webp: "WebP image",
};

/**
 * Get a file extension from a filename.
 */
export function getExtension(fileName: string): string {
  const cleanName = fileName.trim();
  const lastDot = cleanName.lastIndexOf(".");

  if (lastDot <= 0 || lastDot === cleanName.length - 1) {
    return "";
  }

  return cleanName.slice(lastDot + 1).toLowerCase();
}

/**
 * Get a filename without its extension.
 */
export function getBaseName(fileName: string): string {
  const cleanName = fileName.trim();
  const lastDot = cleanName.lastIndexOf(".");

  if (lastDot <= 0) {
    return cleanName;
  }

  return cleanName.slice(0, lastDot);
}

/**
 * Get MIME type from a filename.
 */
export function getMimeType(
  fileName: string,
  fallback = "application/octet-stream"
): string {
  const extension = getExtension(fileName);

  return MIME_TYPE_MAP[extension] ?? fallback;
}

/**
 * Format file size into a readable string.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 Bytes";
  }

  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  const size = bytes / Math.pow(1024, unitIndex);

  return `${Number(size.toFixed(2))} ${units[unitIndex]}`;
}

/**
 * Get complete file metadata.
 */
export function getFileMetadata(file: File): FileMetadata {
  const extension = getExtension(file.name);

  return {
    name: file.name,
    extension,
    baseName: getBaseName(file.name),
    size: file.size,
    formattedSize: formatFileSize(file.size),
    mimeType: file.type || getMimeType(file.name),
    lastModified: file.lastModified,
    lastModifiedDate: new Date(file.lastModified),
  };
}

/**
 * Check whether a filename has an allowed extension.
 */
export function hasAllowedExtension(
  fileName: string,
  allowedExtensions: string[]
): boolean {
  const extension = getExtension(fileName);

  const normalizedExtensions = allowedExtensions.map((item) =>
    item.replace(/^\./, "").toLowerCase()
  );

  return normalizedExtensions.includes(extension);
}

/**
 * Check whether a file is an image.
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/**
 * Check whether a file is a text-based file.
 */
export function isTextFile(file: File): boolean {
  return (
    file.type.startsWith("text/") ||
    [
      "json",
      "xml",
      "javascript",
      "typescript",
    ].includes(getExtension(file.name))
  );
}

/**
 * Check whether a file is a Markdown document.
 */
export function isMarkdownFile(file: File): boolean {
  return ["md", "markdown"].includes(
    getExtension(file.name)
  );
}

/**
 * Check whether a file is a Word DOCX document.
 */
export function isDOCXFile(file: File): boolean {
  return getExtension(file.name) === "docx";
}

/**
 * Generate a safe filename.
 */
export function createSafeFileName(
  fileName: string,
  fallback = "untitled"
): string {
  const sanitized = fileName
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/[. ]+$/g, "");

  return sanitized || fallback;
}

/**
 * Change a file's extension.
 */
export function changeFileExtension(
  fileName: string,
  newExtension: string
): string {
  const baseName = getBaseName(fileName);
  const normalizedExtension = newExtension.replace(/^\./, "");

  if (!normalizedExtension) {
    return baseName;
  }

  return `${baseName}.${normalizedExtension}`;
}

/**
 * Get information about a supported file extension.
 */
export function getFileExtensionInfo(
  extension: string
): FileExtensionInfo | null {
  const normalizedExtension = extension
    .replace(/^\./, "")
    .toLowerCase();

  const mimeType = MIME_TYPE_MAP[normalizedExtension];

  if (!mimeType) return null;

  return {
    extension: normalizedExtension,
    mimeType,
    description:
      FILE_DESCRIPTIONS[normalizedExtension] ??
      "File",
  };
}

/**
 * Check whether a file is within a maximum size.
 */
export function isWithinFileSizeLimit(
  file: File,
  maxSizeMB: number
): boolean {
  if (!Number.isFinite(maxSizeMB) || maxSizeMB < 0) {
    return false;
  }

  return file.size <= maxSizeMB * 1024 * 1024;
}

/**
 * Generate a unique filename when a name already exists.
 */
export function generateUniqueFileName(
  fileName: string,
  existingNames: string[]
): string {
  const existing = new Set(
    existingNames.map((name) => name.toLowerCase())
  );

  if (!existing.has(fileName.toLowerCase())) {
    return fileName;
  }

  const baseName = getBaseName(fileName);
  const extension = getExtension(fileName);

  let counter = 1;
  let candidate = "";

  do {
    candidate = `${baseName}-${counter}${
      extension ? `.${extension}` : ""
    }`;

    counter++;
  } while (existing.has(candidate.toLowerCase()));

  return candidate;
}