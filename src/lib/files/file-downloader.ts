
export type DownloadFileContent = string | Blob | ArrayBuffer | Uint8Array;

export interface FileDownloadOptions {
  fileName: string;
  content: DownloadFileContent;
  mimeType?: string;
  charset?: string;
  autoRevoke?: boolean;
  revokeDelay?: number;
}

export interface DownloadResult {
  success: boolean;
  fileName: string;
  error: string | null;
}

const DEFAULT_MIME_TYPE = "application/octet-stream";
const DEFAULT_REVOKE_DELAY = 1000;

/**
 * Sanitize a filename to prevent invalid filesystem characters.
 */
export function sanitizeFileName(fileName: string): string {
  const sanitized = fileName
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/[. ]+$/g, "")
    .trim();

  return sanitized || "download";
}

/**
 * Convert supported content into a Blob.
 */


export function createDownloadBlob(
  content: DownloadFileContent,
  mimeType = DEFAULT_MIME_TYPE,
  charset = "utf-8"
): Blob {
  const normalizedMimeType = mimeType.includes("charset=")
    ? mimeType
    : `${mimeType};charset=${charset}`;

  if (content instanceof Blob) {
    return content;
  }

  if (typeof content === "string") {
    return new Blob([content], {
      type: normalizedMimeType,
    });
  }

  if (content instanceof ArrayBuffer) {
    return new Blob([content], {
      type: normalizedMimeType,
    });
  }

  // Copy Uint8Array into a standalone ArrayBuffer.
  const bytes = new Uint8Array(content);
  const buffer = new ArrayBuffer(bytes.byteLength);

  new Uint8Array(buffer).set(bytes);

  return new Blob([buffer], {
    type: normalizedMimeType,
  });
}

/**
 * Trigger a browser file download using a Blob.
 */
export function downloadBlob(
  blob: Blob,
  fileName: string,
  options: {
    autoRevoke?: boolean;
    revokeDelay?: number;
  } = {}
): DownloadResult {
  const {
    autoRevoke = true,
    revokeDelay = DEFAULT_REVOKE_DELAY,
  } = options;

  const safeFileName = sanitizeFileName(fileName);

  try {
    if (typeof document === "undefined" || typeof URL === "undefined") {
      throw new Error("File downloads require a browser environment.");
    }

    if (!(blob instanceof Blob)) {
      throw new Error("Invalid Blob provided.");
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = objectUrl;
    link.download = safeFileName;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (autoRevoke) {
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, Math.max(0, revokeDelay));
    }

    return {
      success: true,
      fileName: safeFileName,
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      fileName: safeFileName,
      error:
        error instanceof Error
          ? error.message
          : "Unable to download the file.",
    };
  }
}

/**
 * Download content directly.
 */
export function downloadFile({
  fileName,
  content,
  mimeType = DEFAULT_MIME_TYPE,
  charset = "utf-8",
  autoRevoke = true,
  revokeDelay = DEFAULT_REVOKE_DELAY,
}: FileDownloadOptions): DownloadResult {
  try {
    if (!fileName.trim()) {
      throw new Error("Filename cannot be empty.");
    }

    const blob = createDownloadBlob(
      content,
      mimeType,
      charset
    );

    return downloadBlob(blob, fileName, {
      autoRevoke,
      revokeDelay,
    });
  } catch (error) {
    return {
      success: false,
      fileName: sanitizeFileName(fileName),
      error:
        error instanceof Error
          ? error.message
          : "Unable to create the download.",
    };
  }
}

/**
 * Download a text file.
 */
export function downloadTextFile(
  content: string,
  fileName: string,
  mimeType = "text/plain"
): DownloadResult {
  return downloadFile({
    fileName,
    content,
    mimeType,
    charset: "utf-8",
  });
}

/**
 * Download a JSON file.
 */
export function downloadJSONFile(
  data: unknown,
  fileName = "data.json"
): DownloadResult {
  try {
    const json = JSON.stringify(data, null, 2);

    if (json === undefined) {
      throw new Error("Data cannot be converted to JSON.");
    }

    return downloadTextFile(
      json,
      fileName,
      "application/json"
    );
  } catch (error) {
    return {
      success: false,
      fileName: sanitizeFileName(fileName),
      error:
        error instanceof Error
          ? error.message
          : "Unable to generate JSON file.",
    };
  }
}

/**
 * Download a Markdown file.
 */
export function downloadMarkdownFile(
  markdown: string,
  fileName = "README.md"
): DownloadResult {
  return downloadTextFile(
    markdown,
    fileName,
    "text/markdown"
  );
}

/**
 * Download multiple files individually.
 */
export function downloadMultipleFiles(
  files: Array<{
    fileName: string;
    content: DownloadFileContent;
    mimeType?: string;
  }>
): DownloadResult[] {
  return files.map((file) =>
    downloadFile({
      fileName: file.fileName,
      content: file.content,
      mimeType: file.mimeType,
    })
  );
}
