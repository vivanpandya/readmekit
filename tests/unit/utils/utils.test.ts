
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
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
} from "@/lib/utils";

describe("Utility Functions", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("cn", () => {
    it("should merge class names", () => {
      expect(cn("p-2", "text-sm", "font-bold")).toBe(
        "p-2 text-sm font-bold"
      );
    });

    it("should remove false, null and undefined values", () => {
      expect(cn("p-2", false, null, undefined, "text-sm")).toBe(
        "p-2 text-sm"
      );
    });

    it("should return an empty string when no classes are provided", () => {
      expect(cn()).toBe("");
    });
  });

  describe("clamp", () => {
    it("should return the value when it is within the range", () => {
      expect(clamp(5, 0, 10)).toBe(5);
    });

    it("should return the minimum when value is below the range", () => {
      expect(clamp(-5, 0, 10)).toBe(0);
    });

    it("should return the maximum when value is above the range", () => {
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it("should support negative ranges", () => {
      expect(clamp(-5, -10, -2)).toBe(-5);
    });

    it("should throw when minimum is greater than maximum", () => {
      expect(() => clamp(5, 10, 0)).toThrow(
        "Minimum cannot be greater than maximum."
      );
    });
  });

  describe("formatFileSize", () => {
    it("should format zero bytes", () => {
      expect(formatFileSize(0)).toBe("0 B");
    });

    it("should format bytes", () => {
      expect(formatFileSize(512)).toBe("512.00 B");
    });

    it("should format kilobytes", () => {
      expect(formatFileSize(1024)).toBe("1.00 KB");
    });

    it("should format megabytes", () => {
      expect(formatFileSize(1024 * 1024)).toBe("1.00 MB");
    });

    it("should format gigabytes", () => {
      expect(formatFileSize(1024 ** 3)).toBe("1.00 GB");
    });

    it("should format terabytes", () => {
      expect(formatFileSize(1024 ** 4)).toBe("1.00 TB");
    });

    it("should support custom decimal precision", () => {
      expect(formatFileSize(1536, 1)).toBe("1.5 KB");
    });

    it("should support zero decimal places", () => {
      expect(formatFileSize(1536, 0)).toBe("2 KB");
    });

    it("should return 0 B for negative values", () => {
      expect(formatFileSize(-100)).toBe("0 B");
    });

    it("should return 0 B for non-finite values", () => {
      expect(formatFileSize(Infinity)).toBe("0 B");
      expect(formatFileSize(NaN)).toBe("0 B");
    });
  });

  describe("slugify", () => {
    it("should convert text into a URL-friendly slug", () => {
      expect(slugify("Hello World")).toBe("hello-world");
    });

    it("should convert uppercase characters to lowercase", () => {
      expect(slugify("HELLO WORLD")).toBe("hello-world");
    });

    it("should remove special characters", () => {
      expect(slugify("Hello, World! @2026")).toBe("hello-world-2026");
    });

    it("should remove leading and trailing whitespace", () => {
      expect(slugify("  hello world  ")).toBe("hello-world");
    });

    it("should normalize repeated spaces and hyphens", () => {
      expect(slugify("hello   ---   world")).toBe("hello-world");
    });

    it("should normalize accented characters", () => {
      expect(slugify("Café")).toBe("cafe");
    });

    it("should return an empty string for empty input", () => {
      expect(slugify("")).toBe("");
    });
  });

  describe("capitalize", () => {
    it("should capitalize the first character", () => {
      expect(capitalize("hello")).toBe("Hello");
    });

    it("should preserve the remaining characters", () => {
      expect(capitalize("hELLO")).toBe("HELLO");
    });

    it("should return an empty string for empty input", () => {
      expect(capitalize("")).toBe("");
    });

    it("should handle a single character", () => {
      expect(capitalize("a")).toBe("A");
    });
  });

  describe("toTitleCase", () => {
    it("should convert text into title case", () => {
      expect(toTitleCase("hello world")).toBe("Hello World");
    });

    it("should normalize uppercase input", () => {
      expect(toTitleCase("HELLO WORLD")).toBe("Hello World");
    });

    it("should trim surrounding whitespace", () => {
      expect(toTitleCase("  hello world  ")).toBe("Hello World");
    });

    it("should handle empty strings", () => {
      expect(toTitleCase("")).toBe("");
    });
  });

  describe("truncateText", () => {
    it("should truncate text with the default suffix", () => {
      expect(truncateText("Hello World", 8)).toBe("Hello...");
    });

    it("should return the original text when within the limit", () => {
      expect(truncateText("Hello", 10)).toBe("Hello");
    });

    it("should support a custom suffix", () => {
      expect(truncateText("Hello World", 8, "…")).toBe("Hello W…");
    });

    it("should return an empty string for maximum length zero", () => {
      expect(truncateText("Hello", 0)).toBe("");
    });

    it("should handle maximum length smaller than suffix length", () => {
      expect(truncateText("Hello", 2, "...")).toBe("..");
    });

    it("should throw for negative maximum length", () => {
      expect(() => truncateText("Hello", -1)).toThrow(
        "Maximum length cannot be negative."
      );
    });
  });

  describe("trimLines", () => {
    it("should trim whitespace from every line", () => {
      expect(trimLines("  Hello  \n  World  ")).toBe(
        "Hello\nWorld"
      );
    });

    it("should support Windows line endings", () => {
      expect(trimLines(" Hello \r\n World ")).toBe(
        "Hello\nWorld"
      );
    });

    it("should preserve blank lines", () => {
      expect(trimLines("Hello\n   \nWorld")).toBe(
        "Hello\n\nWorld"
      );
    });

    it("should handle empty input", () => {
      expect(trimLines("")).toBe("");
    });
  });

  describe("countWords", () => {
    it("should count words in a sentence", () => {
      expect(countWords("Hello World from ReadmeKit")).toBe(4);
    });

    it("should handle multiple spaces", () => {
      expect(countWords("Hello    World")).toBe(2);
    });

    it("should handle newlines and tabs", () => {
      expect(countWords("Hello\nWorld\tReadmeKit")).toBe(3);
    });

    it("should return zero for empty input", () => {
      expect(countWords("")).toBe(0);
    });

    it("should return zero for whitespace-only input", () => {
      expect(countWords("   \n  ")).toBe(0);
    });
  });

  describe("countCharacters", () => {
    it("should count characters", () => {
      expect(countCharacters("Hello")).toBe(5);
    });

    it("should include spaces", () => {
      expect(countCharacters("Hello World")).toBe(11);
    });

    it("should count newlines", () => {
      expect(countCharacters("Hello\nWorld")).toBe(11);
    });

    it("should return zero for empty input", () => {
      expect(countCharacters("")).toBe(0);
    });
  });

  describe("generateId", () => {
    it("should generate an ID with the default prefix", () => {
      expect(generateId()).toMatch(/^id-/);
    });

    it("should support a custom prefix", () => {
      expect(generateId("project")).toMatch(/^project-/);
    });

    it("should generate unique IDs", () => {
      const first = generateId();
      const second = generateId();

      expect(first).not.toBe(second);
    });
  });

  describe("isEmpty", () => {
    it("should return true for null", () => {
      expect(isEmpty(null)).toBe(true);
    });

    it("should return true for undefined", () => {
      expect(isEmpty(undefined)).toBe(true);
    });

    it("should return true for an empty string", () => {
      expect(isEmpty("")).toBe(true);
    });

    it("should return true for whitespace-only strings", () => {
      expect(isEmpty("   ")).toBe(true);
    });

    it("should return true for empty arrays", () => {
      expect(isEmpty([])).toBe(true);
    });

    it("should return true for empty objects", () => {
      expect(isEmpty({})).toBe(true);
    });

    it("should return false for non-empty strings", () => {
      expect(isEmpty("hello")).toBe(false);
    });

    it("should return false for non-empty arrays", () => {
      expect(isEmpty([1])).toBe(false);
    });

    it("should return false for non-empty objects", () => {
      expect(isEmpty({ name: "Vivan" })).toBe(false);
    });

    it("should return false for numbers and booleans", () => {
      expect(isEmpty(0)).toBe(false);
      expect(isEmpty(false)).toBe(false);
    });
  });

  describe("isValidEmail", () => {
    it("should accept a valid email", () => {
      expect(isValidEmail("user@example.com")).toBe(true);
    });

    it("should accept email with subdomains", () => {
      expect(isValidEmail("user@mail.example.com")).toBe(true);
    });

    it("should reject an email without @", () => {
      expect(isValidEmail("userexample.com")).toBe(false);
    });

    it("should reject an email without a domain", () => {
      expect(isValidEmail("user@")).toBe(false);
    });

    it("should reject an email without a top-level domain", () => {
      expect(isValidEmail("user@example")).toBe(false);
    });

    it("should reject emails containing whitespace", () => {
      expect(isValidEmail("user name@example.com")).toBe(false);
    });
  });

  describe("isValidUrl", () => {
    it("should accept HTTP URLs", () => {
      expect(isValidUrl("http://example.com")).toBe(true);
    });

    it("should accept HTTPS URLs", () => {
      expect(isValidUrl("https://example.com")).toBe(true);
    });

    it("should reject FTP URLs", () => {
      expect(isValidUrl("ftp://example.com")).toBe(false);
    });

    it("should reject invalid URLs", () => {
      expect(isValidUrl("not-a-url")).toBe(false);
    });

    it("should reject empty strings", () => {
      expect(isValidUrl("")).toBe(false);
    });
  });

  describe("safeJsonParse", () => {
    it("should parse valid JSON", () => {
      expect(safeJsonParse('{"name":"ReadmeKit"}', {})).toEqual({
        name: "ReadmeKit",
      });
    });

    it("should parse JSON arrays", () => {
      expect(safeJsonParse("[1,2,3]", [])).toEqual([1, 2, 3]);
    });

    it("should return fallback for invalid JSON", () => {
      expect(safeJsonParse("invalid-json", { fallback: true })).toEqual({
        fallback: true,
      });
    });

    it("should return fallback for empty input", () => {
      expect(safeJsonParse("", null)).toBeNull();
    });

    it("should preserve the supplied fallback value", () => {
      const fallback = { value: 10 };

      expect(safeJsonParse("invalid", fallback)).toBe(fallback);
    });
  });

  describe("safeJsonStringify", () => {
    it("should stringify objects", () => {
      expect(safeJsonStringify({ name: "ReadmeKit" })).toBe(
        '{"name":"ReadmeKit"}'
      );
    });

    it("should stringify arrays", () => {
      expect(safeJsonStringify([1, 2, 3])).toBe("[1,2,3]");
    });

    it("should stringify strings", () => {
      expect(safeJsonStringify("hello")).toBe('"hello"');
    });

    it("should return the fallback when serialization throws", () => {
      const circular: Record<string, unknown> = {};
      circular.self = circular;

      expect(safeJsonStringify(circular, "fallback")).toBe(
        "fallback"
      );
    });

    it("should return the fallback when JSON.stringify returns undefined", () => {
      expect(safeJsonStringify(undefined, "fallback")).toBe(
        "fallback"
      );
    });
  });

  describe("uniqueArray", () => {
    it("should remove duplicate values", () => {
      expect(uniqueArray([1, 2, 2, 3, 3])).toEqual([1, 2, 3]);
    });

    it("should preserve the original order", () => {
      expect(uniqueArray(["b", "a", "b", "c"])).toEqual([
        "b",
        "a",
        "c",
      ]);
    });

    it("should work with strings", () => {
      expect(uniqueArray(["apple", "banana", "apple"])).toEqual([
        "apple",
        "banana",
      ]);
    });

    it("should return an empty array for empty input", () => {
      expect(uniqueArray([])).toEqual([]);
    });
  });

  describe("groupBy", () => {
    const users = [
      { name: "A", role: "admin" },
      { name: "B", role: "user" },
      { name: "C", role: "admin" },
    ];

    it("should group objects by a selected property", () => {
      expect(groupBy(users, (user) => user.role)).toEqual({
        admin: [
          { name: "A", role: "admin" },
          { name: "C", role: "admin" },
        ],
        user: [{ name: "B", role: "user" }],
      });
    });

    it("should support numeric grouping keys", () => {
      const values = [
        { name: "A", score: 1 },
        { name: "B", score: 2 },
        { name: "C", score: 1 },
      ];

      expect(groupBy(values, (item) => item.score)).toEqual({
        "1": [
          { name: "A", score: 1 },
          { name: "C", score: 1 },
        ],
        "2": [{ name: "B", score: 2 }],
      });
    });

    it("should return an empty object for empty input", () => {
      expect(groupBy([], (item: string) => item)).toEqual({});
    });
  });

  describe("sleep", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should resolve after the specified duration", async () => {
      const promise = sleep(1000);

      await vi.advanceTimersByTimeAsync(999);

      let resolved = false;
      promise.then(() => {
        resolved = true;
      });

      await Promise.resolve();

      expect(resolved).toBe(false);

      await vi.advanceTimersByTimeAsync(1);

      await expect(promise).resolves.toBeUndefined();
    });

    it("should resolve immediately for zero milliseconds", async () => {
      const promise = sleep(0);

      await vi.advanceTimersByTimeAsync(0);

      await expect(promise).resolves.toBeUndefined();
    });

    it("should treat negative durations as zero", async () => {
      const promise = sleep(-100);

      await vi.advanceTimersByTimeAsync(0);

      await expect(promise).resolves.toBeUndefined();
    });
  });

  describe("debounce", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should execute the callback after the delay", () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 300);

      debounced();

      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(300);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should execute only once for rapid calls", () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 300);

      debounced();
      vi.advanceTimersByTime(100);

      debounced();
      vi.advanceTimersByTime(100);

      debounced();
      vi.advanceTimersByTime(300);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should use the latest arguments", () => {
      const callback = vi.fn();
      const debounced = debounce(callback, 200);

      debounced("first");
      debounced("second");

      vi.advanceTimersByTime(200);

      expect(callback).toHaveBeenCalledWith("second");
    });

    it("should use the default delay", () => {
      const callback = vi.fn();
      const debounced = debounce(callback);

      debounced();

      vi.advanceTimersByTime(299);
      expect(callback).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should treat negative delay as zero", () => {
      const callback = vi.fn();
      const debounced = debounce(callback, -100);

      debounced();
      vi.advanceTimersByTime(0);

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe("throttle", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(1000);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should execute the callback on the first eligible call", () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 300);

      throttled();

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should prevent repeated calls within the delay", () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 300);

      throttled();

      vi.advanceTimersByTime(100);
      throttled();

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should execute again after the delay", () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 300);

      throttled();

      vi.advanceTimersByTime(300);
      throttled();

      expect(callback).toHaveBeenCalledTimes(2);
    });

    it("should pass arguments to the callback", () => {
      const callback = vi.fn();
      const throttled = throttle(callback, 300);

      throttled("hello");

      expect(callback).toHaveBeenCalledWith("hello");
    });
  });

  describe("copyToClipboard", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("should return true when clipboard writing succeeds", async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);

      vi.stubGlobal("navigator", {
        clipboard: { writeText },
      });

      await expect(copyToClipboard("Hello")).resolves.toBe(true);

      expect(writeText).toHaveBeenCalledWith("Hello");
    });

    it("should return false when clipboard writing fails", async () => {
      const writeText = vi.fn().mockRejectedValue(
        new Error("Clipboard error")
      );

      vi.stubGlobal("navigator", {
        clipboard: { writeText },
      });

      await expect(copyToClipboard("Hello")).resolves.toBe(false);
    });

    it("should return false when clipboard API is unavailable", async () => {
      vi.stubGlobal("navigator", {});

      await expect(copyToClipboard("Hello")).resolves.toBe(false);
    });
  });

  describe("formatDate", () => {
    it("should format a valid Date object", () => {
      expect(formatDate(new Date(2026, 0, 15))).toBe("15 Jan 2026");
    });

    it("should format a date string", () => {
      expect(formatDate("2026-01-15T12:00:00")).toBe("15 Jan 2026");
    });

    it("should format a timestamp", () => {
      expect(formatDate(new Date(2026, 0, 15).getTime())).toBe(
        "15 Jan 2026"
      );
    });

    it("should support a custom locale", () => {
      expect(formatDate(new Date(2026, 0, 15), "en-US")).toBe(
        "Jan 15, 2026"
      );
    });

    it("should return an empty string for an invalid date", () => {
      expect(formatDate("invalid-date")).toBe("");
    });
  });

  describe("getFileExtension", () => {
    it("should extract a file extension", () => {
      expect(getFileExtension("README.md")).toBe("md");
    });

    it("should convert the extension to lowercase", () => {
      expect(getFileExtension("IMAGE.PNG")).toBe("png");
    });

    it("should handle filenames with multiple dots", () => {
      expect(getFileExtension("archive.backup.zip")).toBe("zip");
    });

    it("should return an empty string for filenames without extensions", () => {
      expect(getFileExtension("README")).toBe("");
    });

    it("should return an empty string for hidden files", () => {
      expect(getFileExtension(".gitignore")).toBe("");
    });

    it("should return an empty string for trailing dots", () => {
      expect(getFileExtension("README.")).toBe("");
    });

    it("should trim surrounding whitespace", () => {
      expect(getFileExtension(" README.md ")).toBe("md");
    });
  });

  describe("removeFileExtension", () => {
    it("should remove a file extension", () => {
      expect(removeFileExtension("README.md")).toBe("README");
    });

    it("should remove only the last extension", () => {
      expect(removeFileExtension("archive.backup.zip")).toBe(
        "archive.backup"
      );
    });

    it("should preserve filenames without extensions", () => {
      expect(removeFileExtension("README")).toBe("README");
    });

    it("should preserve hidden filenames", () => {
      expect(removeFileExtension(".gitignore")).toBe(".gitignore");
    });

    it("should preserve filenames ending with a dot", () => {
      expect(removeFileExtension("README.")).toBe("README");
    });
  });

  describe("sanitizeFileName", () => {
    it("should replace unsafe filename characters", () => {
      expect(sanitizeFileName('file<>:"/\\|?*.txt')).toBe(
        "file-.txt"
      );
    });

    it("should replace spaces with hyphens", () => {
      expect(sanitizeFileName("My Project README.md")).toBe(
        "My-Project-README.md"
      );
    });

    it("should remove repeated hyphens", () => {
      expect(sanitizeFileName("my---file---name")).toBe(
        "my-file-name"
      );
    });

    it("should trim surrounding whitespace", () => {
      expect(sanitizeFileName("  README.md  ")).toBe("README.md");
    });

    it("should handle empty input", () => {
      expect(sanitizeFileName("")).toBe("");
    });
  });

  describe("toBoolean", () => {
    it("should return boolean values unchanged", () => {
      expect(toBoolean(true)).toBe(true);
      expect(toBoolean(false)).toBe(false);
    });

    it("should convert non-zero numbers to true", () => {
      expect(toBoolean(1)).toBe(true);
      expect(toBoolean(-1)).toBe(true);
    });

    it("should convert zero to false", () => {
      expect(toBoolean(0)).toBe(false);
    });

    it("should recognize supported truthy strings", () => {
      expect(toBoolean("true")).toBe(true);
      expect(toBoolean("1")).toBe(true);
      expect(toBoolean("yes")).toBe(true);
      expect(toBoolean("on")).toBe(true);
    });

    it("should ignore string case and surrounding whitespace", () => {
      expect(toBoolean(" YES ")).toBe(true);
      expect(toBoolean(" TRUE ")).toBe(true);
    });

    it("should return false for unsupported strings", () => {
      expect(toBoolean("false")).toBe(false);
      expect(toBoolean("no")).toBe(false);
      expect(toBoolean("off")).toBe(false);
    });

    it("should return false for unsupported types", () => {
      expect(toBoolean(null)).toBe(false);
      expect(toBoolean(undefined)).toBe(false);
      expect(toBoolean({})).toBe(false);
      expect(toBoolean([])).toBe(false);
    });
  });

  describe("isPlainObject", () => {
    it("should return true for plain objects", () => {
      expect(isPlainObject({ name: "ReadmeKit" })).toBe(true);
    });

    it("should return true for empty objects", () => {
      expect(isPlainObject({})).toBe(true);
    });

    it("should return true for objects with null prototypes", () => {
      expect(isPlainObject(Object.create(null))).toBe(true);
    });

    it("should return false for null", () => {
      expect(isPlainObject(null)).toBe(false);
    });

    it("should return false for arrays", () => {
      expect(isPlainObject([])).toBe(false);
    });

    it("should return false for primitive values", () => {
      expect(isPlainObject("hello")).toBe(false);
      expect(isPlainObject(123)).toBe(false);
      expect(isPlainObject(true)).toBe(false);
      expect(isPlainObject(undefined)).toBe(false);
    });

    it("should return false for Date instances", () => {
      expect(isPlainObject(new Date())).toBe(false);
    });
  });

  describe("deepClone", () => {
    it("should clone a plain object", () => {
      const original = {
        name: "ReadmeKit",
        version: 1,
      };

      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
    });

    it("should deeply clone nested objects", () => {
      const original = {
        project: {
          name: "ReadmeKit",
        },
      };

      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned.project).not.toBe(original.project);
    });

    it("should clone arrays", () => {
      const original = [1, 2, { value: 3 }];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[2]).not.toBe(original[2]);
    });

    it("should clone primitive values", () => {
      expect(deepClone("hello")).toBe("hello");
      expect(deepClone(123)).toBe(123);
      expect(deepClone(true)).toBe(true);
    });

    it("should clone structured-cloneable dates", () => {
      const original = new Date("2026-01-15T12:00:00");
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
    });
  });

  describe("Default Export", () => {
    it("should expose utility functions through the default export", async () => {
      const { default: utils } = await import("@/lib/utils");

      expect(utils.cn).toBe(cn);
      expect(utils.clamp).toBe(clamp);
      expect(utils.formatFileSize).toBe(formatFileSize);
      expect(utils.slugify).toBe(slugify);
      expect(utils.capitalize).toBe(capitalize);
      expect(utils.toTitleCase).toBe(toTitleCase);
      expect(utils.truncateText).toBe(truncateText);
      expect(utils.trimLines).toBe(trimLines);
      expect(utils.countWords).toBe(countWords);
      expect(utils.countCharacters).toBe(countCharacters);
      expect(utils.generateId).toBe(generateId);
      expect(utils.isEmpty).toBe(isEmpty);
      expect(utils.isValidEmail).toBe(isValidEmail);
      expect(utils.isValidUrl).toBe(isValidUrl);
      expect(utils.safeJsonParse).toBe(safeJsonParse);
      expect(utils.safeJsonStringify).toBe(safeJsonStringify);
      expect(utils.uniqueArray).toBe(uniqueArray);
      expect(utils.groupBy).toBe(groupBy);
      expect(utils.sleep).toBe(sleep);
      expect(utils.debounce).toBe(debounce);
      expect(utils.throttle).toBe(throttle);
      expect(utils.copyToClipboard).toBe(copyToClipboard);
      expect(utils.formatDate).toBe(formatDate);
      expect(utils.getFileExtension).toBe(getFileExtension);
      expect(utils.removeFileExtension).toBe(removeFileExtension);
      expect(utils.sanitizeFileName).toBe(sanitizeFileName);
      expect(utils.toBoolean).toBe(toBoolean);
      expect(utils.isPlainObject).toBe(isPlainObject);
      expect(utils.deepClone).toBe(deepClone);
    });
  });
});
