
import { describe, it, expect } from "vitest";

import {
  getValidatedExtension,
  validateFileName,
  validateFileExtension,
  validateFileMimeType,
  validateFileSize,
  validateFile,
  validateMultipleFiles,
  isFileAllowed,
  getFileValidationErrors,
} from "@/lib/files/file-validator";

function createFile(
  name = "README.md",
  content = "Sample file content",
  type = "text/markdown",
  lastModified = 1700000000000
): File {
  return new File([content], name, {
    type,
    lastModified,
  });
}

describe("File Validator Utilities", () => {
  describe("getValidatedExtension", () => {
    it("should extract a file extension", () => {
      expect(getValidatedExtension("README.md")).toBe("md");
    });

    it("should convert the extension to lowercase", () => {
      expect(getValidatedExtension("README.MD")).toBe("md");
    });

    it("should return an empty string when there is no extension", () => {
      expect(getValidatedExtension("README")).toBe("");
    });

    it("should return an empty string for hidden filenames", () => {
      expect(getValidatedExtension(".gitignore")).toBe("");
    });

    it("should return an empty string when the filename ends with a dot", () => {
      expect(getValidatedExtension("README.")).toBe("");
    });

    it("should handle filenames with multiple dots", () => {
      expect(getValidatedExtension("my.project.README.md")).toBe("md");
    });

    it("should handle an empty filename", () => {
      expect(getValidatedExtension("")).toBe("");
    });
  });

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

    it("should reject a whitespace-only filename", () => {
      expect(validateFileName("   ")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename cannot be empty.",
});
    });

    it.each([
      "file<name>.md",
      "file>name.md",
      "file:name.md",
      "file/name.md",
      "file\\name.md",
      "file|name.md",
      "file?name.md",
      "file*name.md",
    ])("should reject invalid filename characters in %s", (name) => {
      expect(validateFileName(name)?.code).toBe("INVALID_FILENAME");
    });

    it("should reject filenames containing control characters", () => {
      expect(validateFileName("file\u0001.md")?.code).toBe(
        "INVALID_FILENAME"
      );
    });

    it("should reject filenames starting with a dot", () => {
      expect(validateFileName(".README")).toEqual({
        code: "INVALID_FILENAME",
        message: "Filename must have a valid name and extension.",
      });
    });

    it("should reject filenames ending with a dot", () => {
      expect(validateFileName("README.")?.code).toBe(
        "INVALID_FILENAME"
      );
    });

    it("should accept filenames containing spaces", () => {
      expect(validateFileName("My Project README.md")).toBeNull();
    });

    it("should accept filenames with multiple extensions", () => {
      expect(validateFileName("project.backup.md")).toBeNull();
    });
  });

  describe("validateFileExtension", () => {
    it("should accept an allowed extension", () => {
      const file = createFile("README.md");

      expect(validateFileExtension(file, ["md"])).toBeNull();
    });

    it("should accept extensions with a leading dot", () => {
      const file = createFile("README.md");

      expect(validateFileExtension(file, [".md"])).toBeNull();
    });

    it("should compare extensions case-insensitively", () => {
      const file = createFile("README.MD");

      expect(validateFileExtension(file, ["MD"])).toBeNull();
    });

    it("should reject an unsupported extension", () => {
      const file = createFile("document.exe", "content", "");

      expect(validateFileExtension(file, ["md"])?.code).toBe(
        "UNSUPPORTED_EXTENSION"
      );
    });

    it("should reject a filename without an extension", () => {
      const file = createFile("README", "content", "");

      expect(validateFileExtension(file, ["md"])?.message).toBe(
        "Unsupported file extension: .unknown."
      );
    });

    it("should reject an empty allowed extensions list", () => {
      const file = createFile("README.md");

      expect(validateFileExtension(file, [])?.code).toBe(
        "UNSUPPORTED_EXTENSION"
      );
    });
  });

  describe("validateFileMimeType", () => {
    it("should accept a valid Markdown MIME type", () => {
      const file = createFile("README.md", "content", "text/markdown");

      expect(validateFileMimeType(file)).toBeNull();
    });

    it("should accept text/plain for Markdown files", () => {
      const file = createFile("README.md", "content", "text/plain");

      expect(validateFileMimeType(file)).toBeNull();
    });

    it("should reject a MIME type that does not match the extension", () => {
      const file = createFile("README.md", "content", "application/pdf");

      expect(validateFileMimeType(file)).toEqual({
        code: "INVALID_MIME_TYPE",
        message: "MIME type application/pdf does not match .md files.",
      });
    });

    it("should allow files with an empty MIME type", () => {
      const file = createFile("README.md", "content", "");

      expect(validateFileMimeType(file)).toBeNull();
    });

    it("should accept supported JSON MIME types", () => {
      const file = createFile("data.json", "{}", "application/json");

      expect(validateFileMimeType(file)).toBeNull();
    });

    it("should accept supported ZIP MIME types", () => {
      const file = createFile(
        "archive.zip",
        "content",
        "application/x-zip-compressed"
      );

      expect(validateFileMimeType(file)).toBeNull();
    });

    it("should allow unknown extensions when no MIME mapping exists", () => {
      const file = createFile("document.xyz", "content", "text/plain");

      expect(validateFileMimeType(file)).toBeNull();
    });
  });

  describe("validateFileSize", () => {
    it("should accept a file within the default size limit", () => {
      const file = createFile();

      expect(validateFileSize(file)).toEqual([]);
    });

    it("should reject an empty file by default", () => {
      const file = createFile("empty.md", "", "text/markdown");

      expect(validateFileSize(file)).toEqual([
        {
          code: "EMPTY_FILE",
          message: "The selected file is empty.",
        },
      ]);
    });

    it("should allow an empty file when allowEmpty is true", () => {
      const file = createFile("empty.md", "", "text/markdown");

      expect(validateFileSize(file, 20, 0, true)).toEqual([]);
    });

    it("should reject a file smaller than the minimum size", () => {
      const file = createFile("small.md", "abc");

      expect(validateFileSize(file, 20, 10)).toContainEqual({
        code: "FILE_TOO_SMALL",
        message: "File size must be at least 10 bytes.",
      });
    });

    it("should accept a file equal to the minimum size", () => {
      const file = createFile("minimum.md", "12345");

      expect(validateFileSize(file, 20, 5)).toEqual([]);
    });

    it("should reject a file larger than the maximum size", () => {
      const file = createFile("large.md", "x".repeat(11));

      expect(validateFileSize(file, 0.00001)).toContainEqual({
        code: "FILE_TOO_LARGE",
        message: "File size must not exceed 0.00001 MB.",
      });
    });

    it("should accept a file equal to the maximum size", () => {
      const file = createFile("limit.md", "123456");

      expect(validateFileSize(file, 6 / (1024 * 1024))).toEqual([]);
    });

    it("should reject a negative maximum size", () => {
      const file = createFile();

      expect(validateFileSize(file, -1)).toContainEqual(
        expect.objectContaining({
          code: "FILE_TOO_LARGE",
        })
      );
    });

    it("should reject a non-finite maximum size", () => {
      const file = createFile();

      expect(validateFileSize(file, Number.NaN)).toContainEqual(
        expect.objectContaining({
          code: "FILE_TOO_LARGE",
        })
      );
    });

    it("should report both minimum and maximum size errors when applicable", () => {
      const file = createFile("small.md", "abc");

      const errors = validateFileSize(file, 0, 10);

      expect(errors.map((error) => error.code)).toEqual([
        "FILE_TOO_SMALL",
        "FILE_TOO_LARGE",
      ]);
    });
  });

  describe("validateFile", () => {
    it("should validate a valid Markdown file", () => {
      const file = createFile();

      const result = validateFile(file);

      expect(result.valid).toBe(true);
      expect(result.file).toBe(file);
      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);
      expect(result.extension).toBe("md");
      expect(result.mimeType).toBe("text/markdown");
      expect(result.size).toBe(file.size);
    });

    it("should reject an invalid file object", () => {
      const invalidFile = {
        name: "README.md",
        type: "text/markdown",
      } as File;

      const result = validateFile(invalidFile);

      expect(result.valid).toBe(false);
      expect(result.file).toBeNull();
      expect(result.errors).toContainEqual({
        code: "INVALID_FILE",
        message: "Please provide a valid file.",
      });
      expect(result.size).toBe(0);
    });

    it("should reject an unsupported extension", () => {
      const file = createFile("document.exe", "content", "");

      const result = validateFile(file);

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "UNSUPPORTED_EXTENSION"
      );
    });

    it("should reject an invalid MIME type", () => {
      const file = createFile("README.md", "content", "application/pdf");

      const result = validateFile(file);

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "INVALID_MIME_TYPE"
      );
    });

    it("should skip MIME validation when validateMimeType is false", () => {
      const file = createFile("README.md", "content", "application/pdf");

      const result = validateFile(file, {
        validateMimeType: false,
      });

      expect(result.errors.map((error) => error.code)).not.toContain(
        "INVALID_MIME_TYPE"
      );
    });

    it("should enforce custom allowed extensions", () => {
      const file = createFile("README.md");

      const result = validateFile(file, {
        allowedExtensions: ["txt"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("UNSUPPORTED_EXTENSION");
    });

    it("should enforce custom allowed MIME types", () => {
      const file = createFile("README.md", "content", "text/markdown");

      const result = validateFile(file, {
        allowedMimeTypes: ["application/pdf"],
      });

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "INVALID_MIME_TYPE"
      );
      expect(result.errors.some((error) =>
        error.message.includes("is not allowed")
      )).toBe(true);
    });

    it("should accept a file with a custom allowed MIME type", () => {
      const file = createFile("README.md", "content", "text/markdown");

      const result = validateFile(file, {
        allowedMimeTypes: ["TEXT/MARKDOWN"],
      });

      expect(result.valid).toBe(true);
    });

    it("should warn when the browser cannot identify the MIME type", () => {
      const file = createFile("README.md", "content", "");

      const result = validateFile(file);

      expect(result.warnings).toContain(
        "Browser could not identify the file MIME type."
      );
      expect(result.mimeType).toBe("application/octet-stream");
    });

    it("should reject empty files by default", () => {
      const file = createFile("README.md", "", "text/markdown");

      const result = validateFile(file);

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "EMPTY_FILE"
      );
    });

    it("should allow empty files when configured", () => {
      const file = createFile("README.md", "", "text/markdown");

      const result = validateFile(file, {
        allowEmpty: true,
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("should enforce a custom minimum file size", () => {
      const file = createFile("README.md", "abc");

      const result = validateFile(file, {
        minSizeBytes: 10,
      });

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "FILE_TOO_SMALL"
      );
    });

    it("should enforce a custom maximum file size", () => {
      const file = createFile("README.md", "x".repeat(100));

      const result = validateFile(file, {
        maxSizeMB: 0.00001,
      });

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toContain(
        "FILE_TOO_LARGE"
      );
    });

    it("should return all relevant validation errors", () => {
      const file = createFile(
        "invalid.exe",
        "",
        "application/pdf"
      );

      const result = validateFile(file);

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toEqual(
        expect.arrayContaining([
          "UNSUPPORTED_EXTENSION",
          "EMPTY_FILE",
        ])
      );
    });

    it("should return the original file metadata", () => {
      const file = createFile();

      const result = validateFile(file);

      expect(result.file).toBe(file);
      expect(result.extension).toBe("md");
      expect(result.size).toBe(file.size);
      expect(result.mimeType).toBe(file.type);
    });
  });

  describe("validateMultipleFiles", () => {
    it("should validate multiple files", () => {
      const files = [
        createFile("first.md"),
        createFile("second.txt", "Text", "text/plain"),
      ];

      const results = validateMultipleFiles(files);

      expect(results).toHaveLength(2);
      expect(results.every((result) => result.valid)).toBe(true);
    });

    it("should return separate validation results for each file", () => {
      const files = [
        createFile("valid.md"),
        createFile("invalid.exe", "content", ""),
      ];

      const results = validateMultipleFiles(files);

      expect(results[0].valid).toBe(true);
      expect(results[1].valid).toBe(false);
    });

    it("should apply the same options to all files", () => {
      const files = [
        createFile("first.md"),
        createFile("second.txt", "Text", "text/plain"),
      ];

      const results = validateMultipleFiles(files, {
        allowedExtensions: ["md"],
      });

      expect(results[0].valid).toBe(true);
      expect(results[1].valid).toBe(false);
    });

    it("should return an empty array for no files", () => {
      expect(validateMultipleFiles([])).toEqual([]);
    });
  });

  describe("isFileAllowed", () => {
    it("should return true for an allowed valid file", () => {
      const file = createFile("README.md");

      expect(isFileAllowed(file, ["md"])).toBe(true);
    });

    it("should return false for an unsupported extension", () => {
      const file = createFile("document.pdf", "content", "application/pdf");

      expect(isFileAllowed(file, ["md"])).toBe(false);
    });

    it("should return false for an empty file", () => {
      const file = createFile("README.md", "", "text/markdown");

      expect(isFileAllowed(file, ["md"])).toBe(false);
    });

    it("should return false when MIME type does not match", () => {
      const file = createFile("README.md", "content", "application/pdf");

      expect(isFileAllowed(file, ["md"])).toBe(false);
    });
  });

  describe("getFileValidationErrors", () => {
    it("should return readable messages from validation errors", () => {
      const file = createFile("document.exe", "content", "");
      const result = validateFile(file);

      const messages = getFileValidationErrors(result);

      expect(messages).toContain(
        "Unsupported file extension: .exe."
      );
    });

    it("should return an empty array when there are no errors", () => {
      const file = createFile();
      const result = validateFile(file);

      expect(getFileValidationErrors(result)).toEqual([]);
    });

    it("should return all error messages in order", () => {
      const file = createFile("invalid.exe", "", "application/pdf");
      const result = validateFile(file);

      const messages = getFileValidationErrors(result);

      expect(messages).toHaveLength(result.errors.length);
      expect(messages).toEqual(
        result.errors.map((error) => error.message)
      );
    });
  });
});
