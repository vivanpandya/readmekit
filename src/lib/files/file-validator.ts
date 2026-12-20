export type FileValidationErrorCode =
  | "INVALID_FILE"
  | "EMPTY_FILE"
  | "UNSUPPORTED_EXTENSION"
  | "INVALID_MIME_TYPE"
  | "FILE_TOO_LARGE"
  | "FILE_TOO_SMALL"
  | "INVALID_FILENAME"
  | "INVALID_CONTENT";

export interface FileValidationIssue {
  code: FileValidationErrorCode;
  message: string;
}

export interface FileValidatorOptions {
  allowedExtensions?: string[];
  allowedMimeTypes?: string[];
  maxSizeMB?: number;
  minSizeBytes?: number;
  allowEmpty?: boolean;
  validateMimeType?: boolean;
}

export interface FileValidationResult {
  valid: boolean;
  file: File | null;
  errors: FileValidationIssue[];
  warnings: string[];
  extension: string;
  mimeType: string;
  size: number;
}

const DEFAULT_MAX_SIZE_MB = 20;

const EXTENSION_MIME_MAP: Record<string, string[]> = {
  txt: ["text/plain"],
  md: ["text/markdown", "text/plain"],
  markdown: ["text/markdown", "text/plain"],
  csv: ["text/csv", "application/vnd.ms-excel", "text/plain"],
  tsv: ["text/tab-separated-values", "text/plain"],
  html: ["text/html"],
  htm: ["text/html"],
  json: ["application/json", "text/plain"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  pdf: ["application/pdf"],
  zip: ["application/zip", "application/x-zip-compressed"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  gif: ["image/gif"],
  svg: ["image/svg+xml", "text/xml", "application/xml"],
  webp: ["image/webp"],
};

/**
 * Extract the extension from a filename.
 */
export function getValidatedExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");

  if (lastDot <= 0 || lastDot === fileName.length - 1) {
    return "";
  }

  return fileName.slice(lastDot + 1).toLowerCase();
}

/**
 * Check whether a filename is valid.
 */
export function validateFileName(fileName: string): FileValidationIssue | null {
  if (!fileName.trim()) {
    return {
      code: "INVALID_FILENAME",
      message: "Filename cannot be empty.",
    };
  }

  if (/[<>:"/\\|?*\x00-\x1F]/.test(fileName)) {
    return {
      code: "INVALID_FILENAME",
      message: "Filename contains invalid characters.",
    };
  }

  if (fileName.startsWith(".") || fileName.endsWith(".")) {
    return {
      code: "INVALID_FILENAME",
      message: "Filename must have a valid name and extension.",
    };
  }

  return null;
}

/**
 * Validate a file extension.
 */
export function validateFileExtension(
  file: File,
  allowedExtensions: string[]
): FileValidationIssue | null {
  const extension = getValidatedExtension(file.name);

  const normalizedExtensions = allowedExtensions.map((item) =>
    item.replace(/^\./, "").toLowerCase()
  );

  if (!normalizedExtensions.includes(extension)) {
    return {
      code: "UNSUPPORTED_EXTENSION",
      message: `Unsupported file extension: .${extension || "unknown"}.`,
    };
  }

  return null;
}

/**
 * Validate a file MIME type against its extension.
 */
export function validateFileMimeType(file: File): FileValidationIssue | null {
  const extension = getValidatedExtension(file.name);
  const allowedMimeTypes = EXTENSION_MIME_MAP[extension];

  // Some browsers provide an empty MIME type.
  if (!file.type) {
    return null;
  }

  if (allowedMimeTypes && !allowedMimeTypes.includes(file.type.toLowerCase())) {
    return {
      code: "INVALID_MIME_TYPE",
      message: `MIME type ${file.type} does not match .${extension} files.`,
    };
  }

  return null;
}

/**
 * Validate file size.
 */
export function validateFileSize(
  file: File,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
  minSizeBytes = 0,
  allowEmpty = false
): FileValidationIssue[] {
  const errors: FileValidationIssue[] = [];

  if (!allowEmpty && file.size === 0) {
    errors.push({
      code: "EMPTY_FILE",
      message: "The selected file is empty.",
    });

    return errors;
  }

  if (file.size < minSizeBytes) {
    errors.push({
      code: "FILE_TOO_SMALL",
      message: `File size must be at least ${minSizeBytes} bytes.`,
    });
  }

  if (!Number.isFinite(maxSizeMB) || maxSizeMB < 0 || file.size > maxSizeMB * 1024 * 1024) {
    errors.push({
      code: "FILE_TOO_LARGE",
      message: `File size must not exceed ${maxSizeMB} MB.`,
    });
  }

  return errors;
}

/**
 * Validate a file using configurable rules.
 */
export function validateFile(file: File, options: FileValidatorOptions = {}): FileValidationResult {
  const {
    allowedExtensions = Object.keys(EXTENSION_MIME_MAP),
    allowedMimeTypes,
    maxSizeMB = DEFAULT_MAX_SIZE_MB,
    minSizeBytes = 0,
    allowEmpty = false,
    validateMimeType = true,
  } = options;

  const errors: FileValidationIssue[] = [];
  const warnings: string[] = [];

  if (typeof File === "undefined" || !(file instanceof File)) {
    errors.push({
      code: "INVALID_FILE",
      message: "Please provide a valid file.",
    });

    return {
      valid: false,
      file: null,
      errors,
      warnings,
      extension: "",
      mimeType: "application/octet-stream",
      size: 0,
    };
  }

  const extension = getValidatedExtension(file.name);
  const mimeType = file.type || "application/octet-stream";

  const nameIssue = validateFileName(file.name);

  if (nameIssue) {
    errors.push(nameIssue);
  }

  const extensionIssue = validateFileExtension(file, allowedExtensions);

  if (extensionIssue) {
    errors.push(extensionIssue);
  }

  if (validateMimeType) {
    const mimeIssue = validateFileMimeType(file);

    if (mimeIssue) {
      errors.push(mimeIssue);
    }
  }

  if (allowedMimeTypes?.length && file.type) {
    const normalizedMimeTypes = allowedMimeTypes.map((type) => type.toLowerCase());

    if (!normalizedMimeTypes.includes(file.type.toLowerCase())) {
      errors.push({
        code: "INVALID_MIME_TYPE",
        message: `MIME type ${file.type} is not allowed.`,
      });
    }
  }

  if (!file.type) {
    warnings.push("Browser could not identify the file MIME type.");
  }

  errors.push(...validateFileSize(file, maxSizeMB, minSizeBytes, allowEmpty));

  return {
    valid: errors.length === 0,
    file,
    errors,
    warnings,
    extension,
    mimeType,
    size: file.size,
  };
}

/**
 * Validate multiple files.
 */
export function validateMultipleFiles(
  files: File[],
  options: FileValidatorOptions = {}
): FileValidationResult[] {
  return files.map((file) => validateFile(file, options));
}

/**
 * Validate a file against an allowed extension and MIME type.
 */
export function isFileAllowed(file: File, allowedExtensions: string[]): boolean {
  return validateFile(file, {
    allowedExtensions,
  }).valid;
}

/**
 * Get all validation errors as readable messages.
 */
export function getFileValidationErrors(result: FileValidationResult): string[] {
  return result.errors.map((issue) => issue.message);
}

export default validateFile;
