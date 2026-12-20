/**
 * ZIP Validator
 *
 * Provides validation utilities for ZIP filenames, paths,
 * individual entries, and collections of ZIP entries.
 */

export type ZipValidationErrorCode =
  | "EMPTY_NAME"
  | "INVALID_NAME"
  | "INVALID_PATH"
  | "INVALID_EXTENSION"
  | "DUPLICATE_ENTRY"
  | "EMPTY_ENTRIES"
  | "INVALID_ENTRY";

export interface ZipValidationIssue {
  code: ZipValidationErrorCode;
  message: string;
  path?: string;
}

export interface ZipValidationResult {
  valid: boolean;
  errors: ZipValidationIssue[];
  warnings: ZipValidationIssue[];
}

export interface ZipValidationEntry {
  name: string;
  folder?: string;
}

export interface ZipValidatorOptions {
  allowedExtensions?: string[];
  allowEmptyEntries?: boolean;
  allowFolders?: boolean;
}

const DEFAULT_OPTIONS: Required<ZipValidatorOptions> = {
  allowedExtensions: [],
  allowEmptyEntries: false,
  allowFolders: true,
};

function createResult(
  errors: ZipValidationIssue[] = [],
  warnings: ZipValidationIssue[] = []
): ZipValidationResult {
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validates a ZIP filename.
 */
export function validateZipFileName(filename: string): ZipValidationResult {
  const errors: ZipValidationIssue[] = [];

  if (typeof filename !== "string" || !filename.trim()) {
    errors.push({
      code: "EMPTY_NAME",
      message: "ZIP filename cannot be empty.",
    });

    return createResult(errors);
  }

  const trimmed = filename.trim();

  if (/[\\/<>":|?*\x00-\x1F]/.test(trimmed)) {
    errors.push({
      code: "INVALID_NAME",
      message: "ZIP filename contains invalid filename characters.",
      path: filename,
    });
  }

  if (trimmed === "." || trimmed === "..") {
    errors.push({
      code: "INVALID_NAME",
      message: "ZIP filename cannot be a relative path.",
      path: filename,
    });
  }

  if (trimmed.toLowerCase().endsWith(".zip") === false) {
    errors.push({
      code: "INVALID_EXTENSION",
      message: "ZIP filename must have a .zip extension.",
      path: filename,
    });
  }

  return createResult(errors);
}

/**
 * Validates a path inside a ZIP archive.
 */
export function validateZipPath(path: string): ZipValidationResult {
  const errors: ZipValidationIssue[] = [];

  if (typeof path !== "string" || !path.trim()) {
    errors.push({
      code: "EMPTY_NAME",
      message: "ZIP path cannot be empty.",
    });

    return createResult(errors);
  }

  const normalized = path.replace(/\\/g, "/");

  if (normalized.includes("\0")) {
    errors.push({
      code: "INVALID_PATH",
      message: "ZIP path cannot contain null characters.",
      path,
    });
  }

  const segments = normalized.split("/");

  if (segments.some((segment) => segment === "." || segment === "..")) {
    errors.push({
      code: "INVALID_PATH",
      message: "ZIP path cannot contain relative path segments.",
      path,
    });
  }

  if (segments.some((segment) => /[<>:"|?*\x00-\x1F]/.test(segment))) {
    errors.push({
      code: "INVALID_PATH",
      message: "ZIP path contains invalid filename characters.",
      path,
    });
  }

  if (normalized.replace(/^\/+/, "").trim() === "") {
    errors.push({
      code: "INVALID_PATH",
      message: "ZIP path must contain a valid file or folder name.",
      path,
    });
  }

  return createResult(errors);
}

/**
 * Validates a single ZIP entry.
 */
export function validateZipEntry(
  entry: ZipValidationEntry,
  options: ZipValidatorOptions = {}
): ZipValidationResult {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const errors: ZipValidationIssue[] = [];
  const warnings: ZipValidationIssue[] = [];

  if (!entry || typeof entry !== "object") {
    errors.push({
      code: "INVALID_ENTRY",
      message: "ZIP entry must be a valid object.",
    });

    return createResult(errors);
  }

  if (typeof entry.name !== "string" || !entry.name.trim()) {
    errors.push({
      code: "EMPTY_NAME",
      message: "ZIP entry name cannot be empty.",
    });

    return createResult(errors);
  }

  const nameResult = validateZipPath(entry.name);
  errors.push(...nameResult.errors);

  if (entry.folder !== undefined) {
    if (typeof entry.folder !== "string") {
      errors.push({
        code: "INVALID_PATH",
        message: "ZIP entry folder must be a string.",
        path: String(entry.folder),
      });
    } else if (entry.folder.trim()) {
      const folderResult = validateZipPath(entry.folder);
      errors.push(...folderResult.errors);
    } else {
      warnings.push({
        code: "INVALID_PATH",
        message: "ZIP entry has an empty folder path.",
      });
    }
  }

  if (config.allowedExtensions.length > 0 && !entry.name.endsWith("/")) {
    const extension = entry.name.split(".").pop()?.toLowerCase() ?? "";

    const allowed = config.allowedExtensions.map((item) => item.replace(/^\./, "").toLowerCase());

    if (!allowed.includes(extension)) {
      errors.push({
        code: "INVALID_EXTENSION",
        message: `File extension .${extension} is not allowed.`,
        path: entry.name,
      });
    }
  }

  return createResult(errors, warnings);
}

/**
 * Validates a collection of ZIP entries.
 */
export function validateZipEntries(
  entries: ZipValidationEntry[],
  options: ZipValidatorOptions = {}
): ZipValidationResult {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const errors: ZipValidationIssue[] = [];
  const warnings: ZipValidationIssue[] = [];
  const seenPaths = new Set<string>();

  if (!Array.isArray(entries)) {
    return createResult([
      {
        code: "INVALID_ENTRY",
        message: "ZIP entries must be an array.",
      },
    ]);
  }

  if (entries.length === 0 && !config.allowEmptyEntries) {
    return createResult([
      {
        code: "EMPTY_ENTRIES",
        message: "ZIP archive must contain at least one entry.",
      },
    ]);
  }

  for (const entry of entries) {
    const result = validateZipEntry(entry, config);

    errors.push(...result.errors);
    warnings.push(...result.warnings);

    if (!entry || typeof entry.name !== "string") {
      continue;
    }

    const fullPath = [
      entry.folder?.replace(/\\/g, "/").replace(/\/+$/, ""),
      entry.name.replace(/\\/g, "/").replace(/^\/+/, ""),
    ]
      .filter(Boolean)
      .join("/")
      .toLowerCase();

    if (seenPaths.has(fullPath)) {
      errors.push({
        code: "DUPLICATE_ENTRY",
        message: `Duplicate ZIP entry: ${fullPath}`,
        path: fullPath,
      });
    } else {
      seenPaths.add(fullPath);
    }
  }

  return createResult(errors, warnings);
}

/**
 * Checks whether a ZIP entry is allowed.
 */
export function isZipEntryValid(
  entry: ZipValidationEntry,
  options: ZipValidatorOptions = {}
): boolean {
  return validateZipEntry(entry, options).valid;
}

/**
 * Extracts validation errors from a ZIP entry collection.
 */
export function getZipValidationErrors(
  entries: ZipValidationEntry[],
  options: ZipValidatorOptions = {}
): ZipValidationIssue[] {
  return validateZipEntries(entries, options).errors;
}

const zipValidator = {
  validateZipFileName,
  validateZipPath,
  validateZipEntry,
  validateZipEntries,
  isZipEntryValid,
  getZipValidationErrors,
};

export default zipValidator;
