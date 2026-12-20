import JSZip from "jszip";

export type ZipCompression = "STORE" | "DEFLATE";

export type ZipFileContent = string | Blob | ArrayBuffer | Uint8Array;

export interface ZipFileEntry {
  name: string;
  content: ZipFileContent;
  folder?: string;
  date?: Date;
  binary?: boolean;
}

export interface ZipFolderEntry {
  name: string;
}

export interface ZipGeneratorOptions {
  fileName?: string;
  compression?: ZipCompression;
  compressionLevel?: number;
  platform?: "DOS" | "UNIX";
  createFolders?: boolean;
  comment?: string;
}

export interface ZipGenerationResult {
  blob: Blob;
  fileName: string;
  fileCount: number;
  size: number;
  generatedAt: number;
}

const DEFAULT_ZIP_OPTIONS: Required<ZipGeneratorOptions> = {
  fileName: "readmekit-export.zip",
  compression: "DEFLATE",
  compressionLevel: 6,
  platform: "DOS",
  createFolders: true,
  comment: "Generated with ReadmeKit",
};

/**
 * Normalize a ZIP entry path.
 */
export function normalizeZipPath(path: string): string {
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+/g, "/");

  const segments = normalized.split("/");

  if (
    segments.some(
      (segment) => segment === ".." || segment === "." || /[<>:"|?*\x00-\x1F]/.test(segment)
    )
  ) {
    throw new Error("Invalid ZIP file path.");
  }

  return segments.filter(Boolean).join("/");
}

/**
 * Validate a ZIP filename.
 */
export function validateZipFileName(fileName: string): boolean {
  return (
    typeof fileName === "string" &&
    fileName.trim().length > 0 &&
    !/[\\/<>":|?*\x00-\x1F]/.test(fileName)
  );
}

/**
 * Normalize the output ZIP filename.
 */
function normalizeZipFileName(fileName: string): string {
  const trimmed = fileName.trim();

  if (!validateZipFileName(trimmed)) {
    throw new Error("Invalid ZIP filename.");
  }

  return trimmed.toLowerCase().endsWith(".zip") ? trimmed : `${trimmed}.zip`;
}

/**
 * Resolve ZIP generation options.
 */
function resolveZipOptions(options: ZipGeneratorOptions = {}): Required<ZipGeneratorOptions> {
  const resolved = {
    ...DEFAULT_ZIP_OPTIONS,
    ...options,
  };

  if (
    !Number.isInteger(resolved.compressionLevel) ||
    resolved.compressionLevel < 1 ||
    resolved.compressionLevel > 9
  ) {
    throw new Error("Compression level must be between 1 and 9.");
  }

  return resolved;
}

/**
 * Create a ZIP archive from multiple files.
 */
export async function generateZip(
  files: ZipFileEntry[],
  options: ZipGeneratorOptions = {}
): Promise<ZipGenerationResult> {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("At least one file is required.");
  }

  const settings = resolveZipOptions(options);
  const zip = new JSZip();

  const usedPaths = new Set<string>();

  for (const entry of files) {
    if (!entry.name?.trim()) {
      throw new Error("Every ZIP file must have a name.");
    }

    const fileName = normalizeZipPath(entry.name);

    const folder = entry.folder ? normalizeZipPath(entry.folder) : "";

    const fullPath = folder ? `${folder}/${fileName}` : fileName;

    if (!fullPath) {
      throw new Error("Invalid ZIP entry path.");
    }

    const pathKey = fullPath.toLowerCase();

    if (usedPaths.has(pathKey)) {
      throw new Error(`Duplicate ZIP entry: ${fullPath}`);
    }

    usedPaths.add(pathKey);

    zip.file(fullPath, entry.content, {
      date: entry.date ?? new Date(),
      binary: entry.binary,
      createFolders: settings.createFolders,
    });
  }

  const blob = await zip.generateAsync({
    type: "blob",
    compression: settings.compression,
    compressionOptions: {
      level: settings.compressionLevel,
    },
    platform: settings.platform,
    comment: settings.comment,
  });

  return {
    blob,
    fileName: normalizeZipFileName(settings.fileName),
    fileCount: files.length,
    size: blob.size,
    generatedAt: Date.now(),
  };
}

/**
 * Create a ZIP archive containing an entire folder structure.
 */
export async function generateZipFromFolders(
  files: ZipFileEntry[],
  folders: ZipFolderEntry[] = [],
  options: ZipGeneratorOptions = {}
): Promise<ZipGenerationResult> {
  if (files.length === 0 && folders.length === 0) {
    throw new Error("At least one file or folder is required.");
  }

  const settings = resolveZipOptions(options);
  const zip = new JSZip();

  for (const folder of folders) {
    const folderPath = normalizeZipPath(folder.name);

    if (!folderPath) {
      throw new Error("Invalid folder path.");
    }

    zip.folder(folderPath);
  }

  const usedPaths = new Set<string>();

  for (const entry of files) {
    if (!entry.name?.trim()) {
      throw new Error("Every ZIP file must have a name.");
    }

    const fileName = normalizeZipPath(entry.name);
    const folder = entry.folder ? normalizeZipPath(entry.folder) : "";

    const fullPath = folder ? `${folder}/${fileName}` : fileName;

    const pathKey = fullPath.toLowerCase();

    if (usedPaths.has(pathKey)) {
      throw new Error(`Duplicate ZIP entry: ${fullPath}`);
    }

    usedPaths.add(pathKey);

    zip.file(fullPath, entry.content, {
      date: entry.date ?? new Date(),
      binary: entry.binary,
      createFolders: settings.createFolders,
    });
  }

  const blob = await zip.generateAsync({
    type: "blob",
    compression: settings.compression,
    compressionOptions: {
      level: settings.compressionLevel,
    },
    platform: settings.platform,
    comment: settings.comment,
  });

  return {
    blob,
    fileName: normalizeZipFileName(settings.fileName),
    fileCount: files.length,
    size: blob.size,
    generatedAt: Date.now(),
  };
}

/**
 * Download a generated ZIP archive.
 */
export function downloadZip(blob: Blob, fileName = "readmekit-export.zip"): void {
  if (typeof document === "undefined") {
    throw new Error("ZIP downloads require a browser.");
  }

  if (!(blob instanceof Blob)) {
    throw new Error("A valid ZIP Blob is required.");
  }

  const safeFileName = normalizeZipFileName(fileName);
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = safeFileName;
  anchor.style.display = "none";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Generate and immediately download a ZIP archive.
 */
export async function generateAndDownloadZip(
  files: ZipFileEntry[],
  options: ZipGeneratorOptions = {}
): Promise<ZipGenerationResult> {
  const result = await generateZip(files, options);

  downloadZip(result.blob, result.fileName);

  return result;
}

/**
 * Convert a Blob into an ArrayBuffer.
 */
export async function blobToArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (!(blob instanceof Blob)) {
    throw new Error("A valid Blob is required.");
  }

  return blob.arrayBuffer();
}

/**
 * Get a human-readable file size.
 */
export function formatZipSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const zipGenerator = {
  normalizeZipPath,
  validateZipFileName,
  generateZip,
  generateZipFromFolders,
  downloadZip,
  generateAndDownloadZip,
  blobToArrayBuffer,
  formatZipSize,
};

export default zipGenerator;
