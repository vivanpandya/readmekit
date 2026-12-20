
import { describe, it, expect } from "vitest";

import validateFile, {
  getValidatedExtension,
  validateFileName,
  validateFileExtension,
  validateFileMimeType,
  validateFileSize,
  validateFile as validate,
  validateMultipleFiles,
  isFileAllowed,
  getFileValidationErrors,
} from "@/lib/files/file-validator";

function createFile(
  name: string,
  content = "Hello",
  type = "text/plain"
): File {
  return new File([content], name, { type });
}

describe("file-validator", () => {
  // -----------------------------------------
  // getValidatedExtension
  // -----------------------------------------

  describe("getValidatedExtension", () => {
    it("should extract a file extension", () => {
      expect(getValidatedExtension("README.md")).toBe("md");
    });

    it("should convert the extension to lowercase", () => {
      expect(getValidatedExtension("DOCUMENT.PDF")).toBe("pdf");
    });

    it("should handle multiple dots in filenames", () => {
      expect(getValidatedExtension("backup.archive.zip")).toBe("zip");
    });

    it("should return an empty string when no extension exists", () => {
      expect(getValidatedExtension("README")).toBe("");
    });

    it("should return an empty string for hidden files", () => {
      expect(getValidatedExtension(".env")).toBe("");
    });

    it("should return an empty string when the filename ends with a dot", () => {
      expect(getValidatedExtension("document.")).toBe("");
    });
  });

  // -----------------------------------------
  // validateFileName
  // -----------------------------------------

  describe("validateFileName", () => {
    it("should accept a valid filename", () => {
      expect(validateFileName("README.md")).toBeNull();
    });

    it("should reject an empty filename", () => {
      expect(validateFileName("")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename cannot be empty.",
      });
    });

    it("should reject a filename containing only whitespace", () => {
      expect(validateFileName("   ")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename cannot be empty.",
      });
    });

    it("should reject filenames containing invalid characters", () => {
      expect(validateFileName("my?file.txt")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename contains invalid characters.",
      });
    });

    it("should reject filenames containing path separators", () => {
      expect(validateFileName("folder/file.txt")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename contains invalid characters.",
      });
    });

    it("should reject filenames starting with a dot", () => {
      expect(validateFileName(".hidden.txt")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename must have a valid name and extension.",
      });
    });

    it("should reject filenames ending with a dot", () => {
      expect(validateFileName("document.")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename must have a valid name and extension.",
      });
    });

    it("should reject control characters", () => {
      expect(validateFileName("file\u0001.txt")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename contains invalid characters.",
      });
    });
  });

  // -----------------------------------------
  // validateFileExtension
  // -----------------------------------------

  describe("validateFileExtension", () => {
    it("should accept an allowed extension", () => {
      const file = createFile("README.md");

      expect(
        validateFileExtension(file, ["md", "txt"])
      ).toBeNull();
    });

    it("should support allowed extensions with leading dots", () => {
      const file = createFile("README.md");

      expect(
        validateFileExtension(file, [".md", ".txt"])
      ).toBeNull();
    });

    it("should compare extensions case-insensitively", () => {
      const file = createFile("README.MD");

      expect(
        validateFileExtension(file, [".MD"])
      ).toBeNull();
    });

    it("should reject an unsupported extension", () => {
      const file = createFile("image.png", "image", "image/png");

      expect(
        validateFileExtension(file, ["md", "txt"])
      ).toEqual({
        code: "UNSUPPORTED_EXTENSION",
        message: "Unsupported file extension: .png.",
      });
    });

    it("should reject a filename without an extension", () => {
      const file = createFile("README");

      expect(
        validateFileExtension(file, ["md", "txt"])
      ).toEqual({
        code: "UNSUPPORTED_EXTENSION",
        message: "Unsupported file extension: .unknown.",
      });
    });

    it("should reject an empty allowed extensions list", () => {
      const file = createFile("README.md");

      expect(
        validateFileExtension(file, [])
      ).not.toBeNull();
    });
  });

  // -----------------------------------------
  // validateFileMimeType
  // -----------------------------------------

  describe("validateFileMimeType", () => {
    it("should accept a matching TXT MIME type", () => {
      expect(
        validateFileMimeType(
          createFile("notes.txt", "Hello", "text/plain")
        )
      ).toBeNull();
    });

    it("should accept a matching Markdown MIME type", () => {
      expect(
        validateFileMimeType(
          createFile("README.md", "# Hello", "text/markdown")
        )
      ).toBeNull();
    });

    it("should accept text/plain for Markdown files", () => {
      expect(
        validateFileMimeType(
          createFile("README.md", "# Hello", "text/plain")
        )
      ).toBeNull();
    });

    it("should accept a matching JSON MIME type", () => {
      expect(
        validateFileMimeType(
          createFile("data.json", "{}", "application/json")
        )
      ).toBeNull();
    });

    it("should accept an empty MIME type", () => {
      expect(
        validateFileMimeType(
          createFile("notes.txt", "Hello", "")
        )
      ).toBeNull();
    });

    it("should reject a mismatched MIME type", () => {
      expect(
        validateFileMimeType(
          createFile("notes.txt", "Hello", "image/png")
        )
      ).toEqual({
        code: "INVALID_MIME_TYPE",
        message: "MIME type image/png does not match .txt files.",
      });
    });

    it("should compare MIME types case-insensitively", () => {
      expect(
        validateFileMimeType(
          createFile("notes.txt", "Hello", "TEXT/PLAIN")
        )
      ).toBeNull();
    });

    it("should not reject an unknown extension based on the extension MIME map", () => {
      expect(
        validateFileMimeType(
          createFile("data.xyz", "Hello", "application/custom")
        )
      ).toBeNull();
    });
  });

  // -----------------------------------------
  // validateFileSize
  // -----------------------------------------

  describe("validateFileSize", () => {
    it("should accept a non-empty file within the size limit", () => {
      const file = createFile("notes.txt");

      expect(validateFileSize(file)).toEqual([]);
    });

    it("should reject an empty file by default", () => {
      const file = createFile("empty.txt", "");

      expect(validateFileSize(file)).toEqual([
        {
          code: "EMPTY_FILE",
          message: "The selected file is empty.",
        },
      ]);
    });

    it("should allow an empty file when allowEmpty is true", () => {
      const file = createFile("empty.txt", "");

      expect(
        validateFileSize(file, 20, 0, true)
      ).toEqual([]);
    });

    it("should reject a file smaller than the minimum size", () => {
      const file = createFile("notes.txt", "Hi");

      expect(
        validateFileSize(file, 20, 10)
      ).toEqual([
        {
          code: "FILE_TOO_SMALL",
          message: "File size must be at least 10 bytes.",
        },
      ]);
    });

    it("should accept a file exactly at the minimum size", () => {
      const file = createFile("notes.txt", "Hello");

      expect(
        validateFileSize(file, 20, 5)
      ).toEqual([]);
    });

    it("should reject a file exceeding the maximum size", () => {
      const file = {
        name: "large.txt",
        size: 21 * 1024 * 1024,
      } as File;

      expect(validateFileSize(file, 20)).toEqual([
        {
          code: "FILE_TOO_LARGE",
          message: "File size must not exceed 20 MB.",
        },
      ]);
    });

    it("should accept a file exactly at the maximum size", () => {
      const file = {
        name: "large.txt",
        size: 2 * 1024 * 1024,
      } as File;

      expect(validateFileSize(file, 2)).toEqual([]);
    });

    it("should reject a negative maximum size", () => {
      const file = createFile("notes.txt");

      expect(validateFileSize(file, -1)).toContainEqual({
        code: "FILE_TOO_LARGE",
        message: "File size must not exceed -1 MB.",
      });
    });

    it("should reject a non-finite maximum size", () => {
      const file = createFile("notes.txt");

      expect(validateFileSize(file, Number.NaN)).toContainEqual({
        code: "FILE_TOO_LARGE",
        message: "File size must not exceed NaN MB.",
      });
    });

    it("should return the empty-file error before other size checks", () => {
      const file = createFile("empty.txt", "");

      expect(
        validateFileSize(file, 20, 10, false)
      ).toEqual([
        {
          code: "EMPTY_FILE",
          message: "The selected file is empty.",
        },
      ]);
    });
  });

  // -----------------------------------------
  // validateFile
  // -----------------------------------------

  describe("validateFile", () => {
    it("should validate a valid text file", () => {
      const file = createFile("notes.txt", "Hello", "text/plain");

      const result = validate(file);

      expect(result.valid).toBe(true);
      expect(result.file).toBe(file);
      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);
      expect(result.extension).toBe("txt");
      expect(result.mimeType).toBe("text/plain");
      expect(result.size).toBe(5);
    });

    it("should return the default export as validateFile", () => {
      const file = createFile("notes.txt");

      expect(validateFile(file).valid).toBe(true);
      expect(validateFile).toBe(validate);
    });

    it("should reject an unsupported extension", () => {
      const file = createFile("image.png", "image", "image/png");

      const result = validate(file);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "UNSUPPORTED_EXTENSION",
        message: "Unsupported file extension: .png.",
      });
    });

    it("should reject an invalid filename", () => {
      const file = createFile("bad?.txt");

      const result = validate(file);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "INVALID_FILENAME",
        message: "Filename contains invalid characters.",
      });
    });

    it("should reject an empty file by default", () => {
      const file = createFile("empty.txt", "");

      const result = validate(file);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "EMPTY_FILE",
        message: "The selected file is empty.",
      });
    });

    it("should allow empty files when configured", () => {
      const file = createFile("empty.txt", "");

      const result = validate(file, {
        allowEmpty: true,
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("should reject a MIME type that does not match the extension", () => {
      const file = createFile("notes.txt", "Hello", "image/png");

      const result = validate(file);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "INVALID_MIME_TYPE",
        message: "MIME type image/png does not match .txt files.",
      });
    });

    it("should skip extension MIME validation when disabled", () => {
      const file = createFile("notes.txt", "Hello", "image/png");

      const result = validate(file, {
        validateMimeType: false,
      });

      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    });

    it("should validate against custom allowed extensions", () => {
      const file = createFile("notes.txt");

      const result = validate(file, {
        allowedExtensions: ["md"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("UNSUPPORTED_EXTENSION");
    });

    it("should validate against custom allowed MIME types", () => {
      const file = createFile("notes.txt", "Hello", "text/plain");

      const result = validate(file, {
        allowedMimeTypes: ["application/json"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "INVALID_MIME_TYPE",
        message: "MIME type text/plain is not allowed.",
      });
    });

    it("should accept a file matching custom allowed MIME types", () => {
      const file = createFile("notes.txt", "Hello", "text/plain");

      const result = validate(file, {
        allowedMimeTypes: ["TEXT/PLAIN"],
      });

      expect(result.valid).toBe(true);
    });

    it("should generate a warning when MIME type is empty", () => {
      const file = createFile("notes.txt", "Hello", "");

      const result = validate(file);

      expect(result.warnings).toContain(
        "Browser could not identify the file MIME type."
      );
      expect(result.mimeType).toBe("application/octet-stream");
    });

    it("should reject a file exceeding the configured maximum size", () => {
      const file = {
        name: "large.txt",
        type: "text/plain",
        size: 3 * 1024 * 1024,
      } as File;

      const result = validate(file, {
        maxSizeMB: 2,
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "FILE_TOO_LARGE",
        message: "File size must not exceed 2 MB.",
      });
    });

    it("should reject a file smaller than the configured minimum size", () => {
      const file = createFile("notes.txt", "Hi");

      const result = validate(file, {
        minSizeBytes: 10,
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual({
        code: "FILE_TOO_SMALL",
        message: "File size must be at least 10 bytes.",
      });
    });

    it("should return the file metadata even when validation fails", () => {
      const file = createFile("image.png", "image", "image/png");

      const result = validate(file);

      expect(result.file).toBe(file);
      expect(result.extension).toBe("png");
      expect(result.mimeType).toBe("image/png");
      expect(result.size).toBe(file.size);
    });

    it("should collect multiple validation errors", () => {
      const file = createFile("bad?.txt", "", "image/png");

      const result = validate(file);

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toEqual(
        expect.arrayContaining([
          "INVALID_FILENAME",
          "INVALID_MIME_TYPE",
          "EMPTY_FILE",
        ])
      );
    });

    it("should return a valid result for an allowed PDF file", () => {
      const file = createFile(
        "document.pdf",
        "PDF content",
        "application/pdf"
      );

      const result = validate(file);

      expect(result.valid).toBe(true);
      expect(result.extension).toBe("pdf");
    });
  });

  // -----------------------------------------
  // validateMultipleFiles
  // -----------------------------------------

  describe("validateMultipleFiles", () => {
    it("should validate multiple files", () => {
      const files = [
        createFile("notes.txt"),
        createFile("README.md", "# Hello", "text/markdown"),
      ];

      const results = validateMultipleFiles(files);

      expect(results).toHaveLength(2);
      expect(results[0].valid).toBe(true);
      expect(results[1].valid).toBe(true);
    });

    it("should preserve individual validation results", () => {
      const files = [
        createFile("notes.txt"),
        createFile("image.png", "image", "image/png"),
      ];

      const results = validateMultipleFiles(files);

      expect(results[0].valid).toBe(true);
      expect(results[1].valid).toBe(false);
    });

    it("should apply the same options to every file", () => {
      const files = [
        createFile("notes.txt"),
        createFile("README.md", "# Hello", "text/markdown"),
      ];

      const results = validateMultipleFiles(files, {
        allowedExtensions: ["md"],
      });

      expect(results[0].valid).toBe(false);
      expect(results[1].valid).toBe(true);
    });

    it("should return an empty array for an empty input", () => {
      expect(validateMultipleFiles([])).toEqual([]);
    });
  });

  // -----------------------------------------
  // isFileAllowed
  // -----------------------------------------

  describe("isFileAllowed", () => {
    it("should return true for a valid allowed file", () => {
      const file = createFile("README.md", "# Hello", "text/markdown");

      expect(isFileAllowed(file, ["md", "txt"])).toBe(true);
    });

    it("should return false for a disallowed extension", () => {
      const file = createFile("image.png", "image", "image/png");

      expect(isFileAllowed(file, ["md", "txt"])).toBe(false);
    });

    it("should return false for an empty file", () => {
      const file = createFile("notes.txt", "");

      expect(isFileAllowed(file, ["txt"])).toBe(false);
    });

    it("should return false for a MIME type mismatch", () => {
      const file = createFile("notes.txt", "Hello", "image/png");

      expect(isFileAllowed(file, ["txt"])).toBe(false);
    });

    it("should return false when no extensions are allowed", () => {
      const file = createFile("notes.txt");

      expect(isFileAllowed(file, [])).toBe(false);
    });
  });

  // -----------------------------------------
  // getFileValidationErrors
  // -----------------------------------------

  describe("getFileValidationErrors", () => {
    it("should return readable messages from validation errors", () => {
      const file = createFile("image.png", "image", "image/png");

      const result = validate(file);
      const messages = getFileValidationErrors(result);

      expect(messages).toContain(
        "Unsupported file extension: .png."
      );
    });

    it("should return an empty array when there are no errors", () => {
      const file = createFile("notes.txt");

      const result = validate(file);

      expect(getFileValidationErrors(result)).toEqual([]);
    });

    it("should return all validation error messages", () => {
      const file = createFile("bad?.txt", "", "image/png");

      const result = validate(file);
      const messages = getFileValidationErrors(result);

      expect(messages).toHaveLength(result.errors.length);
      expect(messages).toContain("Filename contains invalid characters.");
      expect(messages).toContain("The selected file is empty.");
    });
  });
});
