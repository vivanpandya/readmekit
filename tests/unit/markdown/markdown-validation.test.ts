
import { describe, it, expect } from "vitest";

import validateFileDefault, {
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

import type { FileValidationResult } from "@/lib/files/file-validator";

function createFile(
  name = "README.md",
  content = "# My Project",
  type = "text/markdown"
): File {
  return new File([content], name, { type });
}

describe("getValidatedExtension", () => {
  it("should extract a lowercase extension", () => {
    expect(getValidatedExtension("README.MD")).toBe("md");
  });

  it("should extract extensions from filenames with multiple dots", () => {
    expect(getValidatedExtension("my.project.readme.md")).toBe("md");
  });

  it("should return an empty string when there is no extension", () => {
    expect(getValidatedExtension("README")).toBe("");
  });

  it("should return an empty string for hidden filenames", () => {
    expect(getValidatedExtension(".gitignore")).toBe("");
  });

  it("should return an empty string when filename ends with a dot", () => {
    expect(getValidatedExtension("README.")).toBe("");
  });

  it("should return an empty string for an empty filename", () => {
    expect(getValidatedExtension("")).toBe("");
  });

  it("should preserve the extension after the last dot", () => {
    expect(getValidatedExtension("file.tar.gz")).toBe("gz");
  });
});

describe("validateFileName", () => {
  it("should accept a valid filename", () => {
    expect(validateFileName("README.md")).toBeNull();
  });

  it("should accept filenames with spaces", () => {
    expect(validateFileName("My Project.md")).toBeNull();
  });

  it("should accept filenames with hyphens and underscores", () => {
    expect(validateFileName("my-project_v2.md")).toBeNull();
  });

  it("should reject an empty filename", () => {
    expect(validateFileName("")).toEqual({
      code: "INVALID_FILENAME",
      message: "Filename cannot be empty.",
    });
  });

  it("should reject a whitespace-only filename", () => {
    expect(validateFileName("   ")?.code).toBe("INVALID_FILENAME");
  });

  it.each([
    "file<name>.md",
    'file"name.md',
    "file:name.md",
    "file/name.md",
    "file\\name.md",
    "file|name.md",
    "file?name.md",
    "file*name.md",
  ])("should reject invalid filename: %s", (name) => {
    expect(validateFileName(name)?.code).toBe("INVALID_FILENAME");
  });

  it("should reject filenames starting with a dot", () => {
    expect(validateFileName(".README.md")?.code).toBe(
      "INVALID_FILENAME"
    );
  });

  it("should reject filenames ending with a dot", () => {
    expect(validateFileName("README.md.")?.code).toBe(
      "INVALID_FILENAME"
    );
  });
});

describe("validateFileExtension", () => {
  it("should accept a supported Markdown extension", () => {
    expect(
      validateFileExtension(createFile(), ["md"])
    ).toBeNull();
  });

  it("should accept the markdown extension", () => {
    expect(
      validateFileExtension(
        createFile("README.markdown"),
        ["markdown"]
      )
    ).toBeNull();
  });

  it("should accept extensions with a leading dot", () => {
    expect(
      validateFileExtension(createFile(), [".md"])
    ).toBeNull();
  });

  it("should match extensions case-insensitively", () => {
    expect(
      validateFileExtension(createFile("README.MD"), ["MD"])
    ).toBeNull();
  });

  it("should reject unsupported extensions", () => {
    expect(
      validateFileExtension(
        createFile("README.exe", "content", "application/octet-stream"),
        ["md"]
      )
    ).toEqual({
      code: "UNSUPPORTED_EXTENSION",
      message: "Unsupported file extension: .exe.",
    });
  });

  it("should reject filenames without extensions", () => {
    expect(
      validateFileExtension(
        createFile("README"),
        ["md"]
      )?.code
    ).toBe("UNSUPPORTED_EXTENSION");
  });

  it("should reject hidden filenames without extensions", () => {
    expect(
      validateFileExtension(
        createFile(".gitignore"),
        ["md"]
      )?.code
    ).toBe("UNSUPPORTED_EXTENSION");
  });
});

describe("validateFileMimeType", () => {
  it("should accept text/markdown for MD files", () => {
    expect(
      validateFileMimeType(createFile())
    ).toBeNull();
  });

  it("should accept text/plain for MD files", () => {
    expect(
      validateFileMimeType(
        createFile("README.md", "content", "text/plain")
      )
    ).toBeNull();
  });

  it("should accept text/markdown for markdown files", () => {
    expect(
      validateFileMimeType(
        createFile("README.markdown", "content", "text/markdown")
      )
    ).toBeNull();
  });

  it("should accept an empty MIME type", () => {
    expect(
      validateFileMimeType(
        createFile("README.md", "content", "")
      )
    ).toBeNull();
  });

  it("should reject a mismatched MIME type", () => {
    expect(
      validateFileMimeType(
        createFile("README.md", "content", "application/pdf")
      )
    ).toEqual({
      code: "INVALID_MIME_TYPE",
      message: "MIME type application/pdf does not match .md files.",
    });
  });

  it("should accept a valid PDF MIME type", () => {
    expect(
      validateFileMimeType(
        createFile("document.pdf", "content", "application/pdf")
      )
    ).toBeNull();
  });

  it("should not reject unknown extensions based on MIME mapping", () => {
    expect(
      validateFileMimeType(
        createFile("file.unknown", "content", "text/plain")
      )
    ).toBeNull();
  });
});

describe("validateFileSize", () => {
  it("should accept a non-empty file within the size limit", () => {
    expect(
      validateFileSize(createFile())
    ).toEqual([]);
  });

  it("should reject an empty file by default", () => {
    expect(
      validateFileSize(createFile("README.md", ""))
    ).toEqual([
      {
        code: "EMPTY_FILE",
        message: "The selected file is empty.",
      },
    ]);
  });

  it("should allow empty files when allowEmpty is true", () => {
    expect(
      validateFileSize(createFile("README.md", ""), 20, 0, true)
    ).toEqual([]);
  });

  it("should reject a file smaller than the minimum size", () => {
    expect(
      validateFileSize(createFile("README.md", "abc"), 20, 10)
    ).toContainEqual({
      code: "FILE_TOO_SMALL",
      message: "File size must be at least 10 bytes.",
    });
  });

  it("should accept a file equal to the minimum size", () => {
    const file = createFile("README.md", "12345");

    expect(
      validateFileSize(file, 20, 5)
    ).toEqual([]);
  });

  it("should reject a file larger than the maximum size", () => {
    const file = createFile("README.md", "x".repeat(1024));

    expect(
      validateFileSize(file, 0.0001)
    ).toContainEqual({
      code: "FILE_TOO_LARGE",
      message: "File size must not exceed 0.0001 MB.",
    });
  });

  it("should accept a file within a custom maximum size", () => {
    expect(
      validateFileSize(createFile(), 1)
    ).toEqual([]);
  });

  it("should reject a file when maximum size is negative", () => {
    expect(
      validateFileSize(createFile(), -1)
    ).toContainEqual(
      expect.objectContaining({ code: "FILE_TOO_LARGE" })
    );
  });

  it("should reject a file when maximum size is not finite", () => {
    expect(
      validateFileSize(createFile(), Number.NaN)
    ).toContainEqual(
      expect.objectContaining({ code: "FILE_TOO_LARGE" })
    );
  });
});

describe("validateFile", () => {
  it("should validate a normal Markdown file", () => {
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

  it("should use the default maximum size of 20 MB", () => {
    const result = validateFile(createFile());

    expect(result.valid).toBe(true);
  });

  it("should reject an unsupported extension", () => {
    const result = validateFile(
      createFile("README.exe", "content", "application/octet-stream"),
      { allowedExtensions: ["md"] }
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "UNSUPPORTED_EXTENSION",
      })
    );
  });

  it("should reject an invalid filename", () => {
    const result = validateFile(
      createFile("bad/name.md")
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "INVALID_FILENAME",
      })
    );
  });

  it("should reject a mismatched MIME type", () => {
    const result = validateFile(
      createFile("README.md", "content", "application/pdf")
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "INVALID_MIME_TYPE",
      })
    );
  });

  it("should skip MIME validation when validateMimeType is false", () => {
    const result = validateFile(
      createFile("README.md", "content", "application/pdf"),
      { validateMimeType: false }
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("should validate against custom allowed MIME types", () => {
    const result = validateFile(createFile(), {
      allowedMimeTypes: ["application/pdf"],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "INVALID_MIME_TYPE",
        message: "MIME type text/markdown is not allowed.",
      })
    );
  });

  it("should accept a file with a custom allowed MIME type", () => {
    const result = validateFile(createFile(), {
      allowedMimeTypes: ["text/markdown"],
    });

    expect(result.valid).toBe(true);
  });

  it("should warn when browser cannot identify MIME type", () => {
    const result = validateFile(
      createFile("README.md", "content", "")
    );

    expect(result.valid).toBe(true);
    expect(result.warnings).toContain(
      "Browser could not identify the file MIME type."
    );
    expect(result.mimeType).toBe("application/octet-stream");
  });

  it("should reject empty files by default", () => {
    const result = validateFile(
      createFile("README.md", "")
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ code: "EMPTY_FILE" })
    );
  });

  it("should allow empty files when configured", () => {
    const result = validateFile(
      createFile("README.md", ""),
      { allowEmpty: true }
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("should enforce minimum file size", () => {
    const result = validateFile(createFile(), {
      minSizeBytes: 100,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ code: "FILE_TOO_SMALL" })
    );
  });

  it("should enforce maximum file size", () => {
    const result = validateFile(
      createFile("README.md", "x".repeat(1024)),
      { maxSizeMB: 0.0001 }
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ code: "FILE_TOO_LARGE" })
    );
  });

  it("should return file metadata even when validation fails", () => {
    const file = createFile(
      "README.exe",
      "content",
      "application/octet-stream"
    );

    const result = validateFile(file, {
      allowedExtensions: ["md"],
    });

    expect(result.file).toBe(file);
    expect(result.extension).toBe("exe");
    expect(result.size).toBe(file.size);
    expect(result.valid).toBe(false);
  });

  it("should use custom allowed extensions", () => {
    const result = validateFile(
      createFile("README.txt", "content", "text/plain"),
      { allowedExtensions: ["txt"] }
    );

    expect(result.valid).toBe(true);
  });

  it("should use an empty allowed extension list", () => {
    const result = validateFile(createFile(), {
      allowedExtensions: [],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "UNSUPPORTED_EXTENSION",
      })
    );
  });

  it("should return multiple errors when multiple rules fail", () => {
    const result = validateFile(
      createFile("README.exe", "content", "application/pdf"),
      {
        allowedExtensions: ["md"],
        allowedMimeTypes: ["text/markdown"],
      }
    );

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });

    it("should be available as the default export", () => {
    expect(validateFileDefault).toBe(validateFile);
    });
});

describe("validateMultipleFiles", () => {
  it("should validate multiple files", () => {
    const files = [
      createFile("README.md"),
      createFile("notes.txt", "Some notes", "text/plain"),
    ];

    const results = validateMultipleFiles(files);

    expect(results).toHaveLength(2);
    expect(results[0].valid).toBe(true);
    expect(results[1].valid).toBe(true);
  });

  it("should return an empty array for no files", () => {
    expect(validateMultipleFiles([])).toEqual([]);
  });

  it("should preserve the order of input files", () => {
    const files = [
      createFile("first.md"),
      createFile("second.md"),
      createFile("third.md"),
    ];

    const results = validateMultipleFiles(files);

    expect(results.map((result) => result.file?.name)).toEqual([
      "first.md",
      "second.md",
      "third.md",
    ]);
  });

  it("should validate each file independently", () => {
    const files = [
      createFile("valid.md"),
      createFile("invalid.exe", "content", "application/octet-stream"),
    ];

    const results = validateMultipleFiles(files, {
      allowedExtensions: ["md"],
    });

    expect(results[0].valid).toBe(true);
    expect(results[1].valid).toBe(false);
  });

  it("should apply custom options to every file", () => {
    const files = [
      createFile("one.md"),
      createFile("two.md"),
    ];

    const results = validateMultipleFiles(files, {
      allowedExtensions: ["txt"],
    });

    expect(results.every((result) => !result.valid)).toBe(true);
  });
});

describe("isFileAllowed", () => {
  it("should return true for an allowed file", () => {
    expect(
      isFileAllowed(createFile(), ["md"])
    ).toBe(true);
  });

  it("should return false for a disallowed extension", () => {
    expect(
      isFileAllowed(
        createFile("document.pdf", "content", "application/pdf"),
        ["md"]
      )
    ).toBe(false);
  });

  it("should return false for an empty file", () => {
    expect(
      isFileAllowed(createFile("README.md", ""), ["md"])
    ).toBe(false);
  });

  it("should return false for a MIME type mismatch", () => {
    expect(
      isFileAllowed(
        createFile("README.md", "content", "application/pdf"),
        ["md"]
      )
    ).toBe(false);
  });

  it("should return false when allowed extensions are empty", () => {
    expect(
      isFileAllowed(createFile(), [])
    ).toBe(false);
  });
});

describe("getFileValidationErrors", () => {
  it("should return readable messages from validation errors", () => {
    const result = validateFile(
      createFile("README.exe", "content", "application/octet-stream"),
      { allowedExtensions: ["md"] }
    );

    expect(getFileValidationErrors(result)).toContain(
      "Unsupported file extension: .exe."
    );
  });

  it("should return an empty array when there are no errors", () => {
    const result = validateFile(createFile());

    expect(getFileValidationErrors(result)).toEqual([]);
  });

  it("should return all validation error messages", () => {
    const result: FileValidationResult = {
      valid: false,
      file: null,
      errors: [
        {
          code: "INVALID_FILENAME",
          message: "Invalid filename.",
        },
        {
          code: "EMPTY_FILE",
          message: "The selected file is empty.",
        },
      ],
      warnings: [],
      extension: "",
      mimeType: "application/octet-stream",
      size: 0,
    };

    expect(getFileValidationErrors(result)).toEqual([
      "Invalid filename.",
      "The selected file is empty.",
    ]);
  });
});
