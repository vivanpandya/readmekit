
import { describe, it, expect } from "vitest";

import {
  validateZipFileName,
  validateZipPath,
  validateZipEntry,
  validateZipEntries,
  isZipEntryValid,
  getZipValidationErrors,
} from "@/lib/zip/zip-validator";

describe("ZIP Validator", () => {
  // --------------------------------------------------
  // validateZipFileName
  // --------------------------------------------------

  describe("validateZipFileName", () => {
    it("should accept a valid ZIP filename", () => {
      const result = validateZipFileName("readmekit.zip");

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject an empty filename", () => {
      const result = validateZipFileName("");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("EMPTY_NAME");
    });

    it("should reject a filename containing only spaces", () => {
      const result = validateZipFileName("   ");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("EMPTY_NAME");
    });

    it("should reject filenames containing forward slashes", () => {
      const result = validateZipFileName("folder/readmekit.zip");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("INVALID_NAME");
    });

    it("should reject filenames containing backslashes", () => {
      const result = validateZipFileName("folder\\readmekit.zip");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("INVALID_NAME");
    });

    it("should reject filenames without a ZIP extension", () => {
      const result = validateZipFileName("readmekit.txt");

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "INVALID_EXTENSION",
      )).toBe(true);
    });

    it("should accept uppercase ZIP extensions", () => {
      const result = validateZipFileName("READMEKIT.ZIP");

      expect(result.valid).toBe(true);
    });

    it("should reject null characters", () => {
      const result = validateZipFileName("readme\0kit.zip");

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "INVALID_NAME",
      )).toBe(true);
    });

    it("should reject relative path names", () => {
      expect(validateZipFileName("..").valid).toBe(false);
      expect(validateZipFileName(".").valid).toBe(false);
    });
  });

  // --------------------------------------------------
  // validateZipPath
  // --------------------------------------------------

  describe("validateZipPath", () => {
    it("should accept a valid file path", () => {
      const result = validateZipPath("docs/readme.md");

      expect(result.valid).toBe(true);
    });

    it("should accept a path containing backslashes", () => {
      const result = validateZipPath("docs\\readme.md");

      expect(result.valid).toBe(true);
    });

    it("should reject an empty path", () => {
      const result = validateZipPath("");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("EMPTY_NAME");
    });

    it("should reject a path containing parent directory traversal", () => {
      const result = validateZipPath("../secret.txt");

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("INVALID_PATH");
    });

    it("should reject a path containing current directory segments", () => {
      const result = validateZipPath("./readme.md");

      expect(result.valid).toBe(false);
    });

    it("should reject null characters in paths", () => {
      const result = validateZipPath("docs\0/readme.md");

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "INVALID_PATH",
      )).toBe(true);
    });

    it("should reject a path containing only slashes", () => {
      const result = validateZipPath("///");

      expect(result.valid).toBe(false);
    });

    it("should accept nested directory paths", () => {
      const result = validateZipPath(
        "project/docs/guides/readme.md",
      );

      expect(result.valid).toBe(true);
    });
  });

  // --------------------------------------------------
  // validateZipEntry
  // --------------------------------------------------

  describe("validateZipEntry", () => {
    it("should accept a valid ZIP entry", () => {
      const result = validateZipEntry({
        name: "readme.md",
      });

      expect(result.valid).toBe(true);
    });

    it("should accept an entry with a valid folder", () => {
      const result = validateZipEntry({
        name: "readme.md",
        folder: "docs",
      });

      expect(result.valid).toBe(true);
    });

    it("should reject an entry with an empty name", () => {
      const result = validateZipEntry({
        name: "",
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("EMPTY_NAME");
    });

    it("should reject an invalid entry path", () => {
      const result = validateZipEntry({
        name: "../readme.md",
      });

      expect(result.valid).toBe(false);
    });

    it("should reject an invalid folder path", () => {
      const result = validateZipEntry({
        name: "readme.md",
        folder: "../docs",
      });

      expect(result.valid).toBe(false);
    });

    it("should warn when the folder is empty", () => {
      const result = validateZipEntry({
        name: "readme.md",
        folder: "",
      });

      expect(result.valid).toBe(true);
      expect(result.warnings).toHaveLength(1);
    });

    it("should reject a file with a disallowed extension", () => {
      const result = validateZipEntry(
        { name: "document.exe" },
        { allowedExtensions: ["md", "txt"] },
      );

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "INVALID_EXTENSION",
      )).toBe(true);
    });

    it("should accept a file with an allowed extension", () => {
      const result = validateZipEntry(
        { name: "readme.md" },
        { allowedExtensions: ["md", "txt"] },
      );

      expect(result.valid).toBe(true);
    });
  });

  // --------------------------------------------------
  // validateZipEntries
  // --------------------------------------------------

  describe("validateZipEntries", () => {
    it("should accept a valid collection of entries", () => {
      const result = validateZipEntries([
        { name: "readme.md" },
        { name: "package.json" },
        { name: "docs/guide.md" },
      ]);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject an empty collection by default", () => {
      const result = validateZipEntries([]);

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("EMPTY_ENTRIES");
    });

    it("should allow an empty collection when configured", () => {
      const result = validateZipEntries([], {
        allowEmptyEntries: true,
      });

      expect(result.valid).toBe(true);
    });

    it("should reject duplicate entries", () => {
      const result = validateZipEntries([
        { name: "readme.md" },
        { name: "readme.md" },
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "DUPLICATE_ENTRY",
      )).toBe(true);
    });

    it("should detect duplicates regardless of letter case", () => {
      const result = validateZipEntries([
        { name: "README.md" },
        { name: "readme.md" },
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "DUPLICATE_ENTRY",
      )).toBe(true);
    });

    it("should allow the same filename in different folders", () => {
      const result = validateZipEntries([
        { name: "readme.md", folder: "docs" },
        { name: "readme.md", folder: "guides" },
      ]);

      expect(result.valid).toBe(true);
    });

    it("should detect duplicate paths across folder and name", () => {
      const result = validateZipEntries([
        { name: "docs/readme.md" },
        { name: "readme.md", folder: "docs" },
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors.some(
        (error) => error.code === "DUPLICATE_ENTRY",
      )).toBe(true);
    });

    it("should reject entries containing invalid paths", () => {
      const result = validateZipEntries([
        { name: "readme.md" },
        { name: "../secret.txt" },
      ]);

      expect(result.valid).toBe(false);
    });
  });

  // --------------------------------------------------
  // isZipEntryValid
  // --------------------------------------------------

  describe("isZipEntryValid", () => {
    it("should return true for a valid entry", () => {
      expect(
        isZipEntryValid({ name: "readme.md" }),
      ).toBe(true);
    });

    it("should return false for an invalid entry", () => {
      expect(
        isZipEntryValid({ name: "../secret.md" }),
      ).toBe(false);
    });

    it("should respect validation options", () => {
      expect(
        isZipEntryValid(
          { name: "document.exe" },
          { allowedExtensions: ["md"] },
        ),
      ).toBe(false);
    });
  });

  // --------------------------------------------------
  // getZipValidationErrors
  // --------------------------------------------------

  describe("getZipValidationErrors", () => {
    it("should return an empty array for valid entries", () => {
      const errors = getZipValidationErrors([
        { name: "readme.md" },
      ]);

      expect(errors).toEqual([]);
    });

    it("should return errors for invalid entries", () => {
      const errors = getZipValidationErrors([
        { name: "../secret.md" },
      ]);

      expect(errors.length).toBeGreaterThan(0);
    });

    it("should return duplicate entry errors", () => {
      const errors = getZipValidationErrors([
        { name: "readme.md" },
        { name: "readme.md" },
      ]);

      expect(
        errors.some((error) => error.code === "DUPLICATE_ENTRY"),
      ).toBe(true);
    });
  });
});
