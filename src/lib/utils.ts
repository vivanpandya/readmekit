
/**
 * Merge class names conditionally.
 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Clamp a number between minimum and maximum values.
 */
export function clamp(
  value: number,
  min: number,
  max: number
): number {
  if (min > max) {
    throw new Error("Minimum cannot be greater than maximum.");
  }

  return Math.min(Math.max(value, min), max);
}

/**
 * Format bytes into a human-readable file size.
 */
export function formatFileSize(
  bytes: number,
  decimals = 2
): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }

  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  const size = bytes / Math.pow(1024, unitIndex);

  return `${size.toFixed(Math.max(0, decimals))} ${units[unitIndex]}`;
}

/**
 * Convert a string into a URL-friendly slug.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Capitalize the first character of a string.
 */
export function capitalize(value: string): string {
  if (!value) return "";

  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Convert a string into title case.
 */
export function toTitleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

/**
 * Truncate text to a maximum length.
 */
export function truncateText(
  value: string,
  maxLength: number,
  suffix = "..."
): string {
  if (maxLength < 0) {
    throw new Error("Maximum length cannot be negative.");
  }

  if (value.length <= maxLength) return value;

  if (maxLength <= suffix.length) {
    return suffix.slice(0, maxLength);
  }

  return `${value.slice(0, maxLength - suffix.length)}${suffix}`;
}

/**
 * Remove leading and trailing whitespace from every line.
 */
export function trimLines(value: string): string {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .join("\n");
}

/**
 * Count words in a string.
 */
export function countWords(value: string): number {
  const trimmed = value.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Count characters in a string.
 */
export function countCharacters(value: string): number {
  return value.length;
}

/**
 * Generate a unique identifier.
 */
export function generateId(prefix = "id"): string {
  const id =
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return `${prefix}-${id}`;
}

/**
 * Check whether a value is empty.
 */
export function isEmpty(
  value: unknown
): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }

  return false;
}

/**
 * Check whether a value is a valid email address.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Check whether a value is a valid URL.
 */
export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Safely parse JSON.
 */
export function safeJsonParse<T>(
  value: string,
  fallback: T
): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely stringify JSON.
 */
export function safeJsonStringify(
  value: unknown,
  fallback = ""
): string {
  try {
    const result = JSON.stringify(value);

    return result ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Remove duplicate values from an array.
 */
export function uniqueArray<T>(
  values: T[]
): T[] {
  return [...new Set(values)];
}

/**
 * Group an array by a selected key.
 */
export function groupBy<T, K extends string | number>(
  values: T[],
  getKey: (item: T) => K
): Record<string, T[]> {
  return values.reduce<Record<string, T[]>>(
    (groups, item) => {
      const key = String(getKey(item));

      (groups[key] ??= []).push(item);

      return groups;
    },
    {}
  );
}

/**
 * Wait for a specified duration.
 */
export function sleep(
  milliseconds: number
): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(0, milliseconds));
  });
}

/**
 * Create a debounced function.
 */
export function debounce<T extends (...args: never[]) => void>(
  callback: T,
  delay = 300
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>) => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      callback(...args);
    }, Math.max(0, delay));
  };
}

/**
 * Create a throttled function.
 */
export function throttle<T extends (...args: never[]) => void>(
  callback: T,
  delay = 300
): (...args: Parameters<T>) => void {
  let lastExecution = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();

    if (now - lastExecution < delay) {
      return;
    }

    lastExecution = now;
    callback(...args);
  };
}

/**
 * Copy text to the clipboard.
 */
export async function copyToClipboard(
  text: string
): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard?.writeText
  ) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format a date into a readable string.
 */
export function formatDate(
  date: Date | string | number,
  locale = "en-IN"
): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

/**
 * Get the extension from a filename.
 */
export function getFileExtension(
  fileName: string
): string {
  const normalized = fileName.trim();
  const lastDot = normalized.lastIndexOf(".");

  if (lastDot <= 0 || lastDot === normalized.length - 1) {
    return "";
  }

  return normalized.slice(lastDot + 1).toLowerCase();
}

/**
 * Remove the extension from a filename.
 */
export function removeFileExtension(
  fileName: string
): string {
  const lastDot = fileName.lastIndexOf(".");

  if (lastDot <= 0) return fileName;

  return fileName.slice(0, lastDot);
}

/**
 * Normalize a filename for safe downloads.
 */
export function sanitizeFileName(
  fileName: string
): string {
  return fileName
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Convert a value into a boolean.
 */
export function toBoolean(
  value: unknown
): boolean {
  if (typeof value === "boolean") return value;

  if (typeof value === "number") {
    return value !== 0;
  }

  if (typeof value === "string") {
    return ["true", "1", "yes", "on"].includes(
      value.trim().toLowerCase()
    );
  }

  return false;
}

/**
 * Check whether a value is a plain object.
 */
export function isPlainObject(
  value: unknown
): value is Record<string, unknown> {
  if (
    value === null ||
    typeof value !== "object"
  ) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
}

/**
 * Deep clone structured-cloneable data.
 */
export function deepClone<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }

  return safeJsonParse<T>(
    safeJsonStringify(value),
    value
  );
}

const utils = {
  cn,
  clamp,
  formatFileSize,
  slugify,
  capitalize,
  toTitleCase,
  truncateText,
  trimLines,
  countWords,
  countCharacters,
  generateId,
  isEmpty,
  isValidEmail,
  isValidUrl,
  safeJsonParse,
  safeJsonStringify,
  uniqueArray,
  groupBy,
  sleep,
  debounce,
  throttle,
  copyToClipboard,
  formatDate,
  getFileExtension,
  removeFileExtension,
  sanitizeFileName,
  toBoolean,
  isPlainObject,
  deepClone,
};

export default utils;
