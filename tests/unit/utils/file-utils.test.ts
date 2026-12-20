
import { describe, it, expect } from "vitest";
import {
  getExtension,
  getBaseName,
  getMimeType,
  formatFileSize,
  getFileMetadata,
  hasAllowedExtension,
  isImageFile,
  isTextFile,
  isMarkdownFile,
  isDOCXFile,
  createSafeFileName,
  changeFileExtension,
  getFileExtensionInfo,
  isWithinFileSizeLimit,
  generateUniqueFileName,
} from "@/lib/files/file-utils";

function createFile(
  name: string,
  options: {
    type?: string;
    size?: number;
    lastModified?: number;
  } = {}
): File {
  const {
    type = "",
    size = 0,
    lastModified = 1700000000000,
  } = options;

  const content = "x".repeat(size);

  return new File([content], name, {
    type,
    lastModified,
  });
}

describe("getExtension", () => {
  it("should return the lowercase extension", () => {
    expect(getExtension("README.MD")).toBe("md");
  });

  it("should support filenames with multiple dots", () => {
    expect(getExtension("project.backup.tar.gz")).toBe("gz");
  });

  it("should trim surrounding whitespace", () => {
    expect(getExtension("  README.md  ")).toBe("md");
  });

  it("should return an empty string when there is no extension", () => {
    expect(getExtension("README")).toBe("");
  });

  it("should return an empty string for hidden files", () => {
    expect(getExtension(".gitignore")).toBe("");
  });

  it("should return an empty string for filenames ending with a dot", () => {
    expect(getExtension("README.")).toBe("");
  });

  it("should handle an empty filename", () => {
    expect(getExtension("")).toBe("");
  });
});

describe("getBaseName", () => {
  it("should remove the extension", () => {
    expect(getBaseName("README.md")).toBe("README");
  });

  it("should remove only the last extension", () => {
    expect(getBaseName("archive.tar.gz")).toBe("archive.tar");
  });

  it("should trim surrounding whitespace", () => {
    expect(getBaseName("  README.md  ")).toBe("README");
  });

  it("should preserve filenames without extensions", () => {
    expect(getBaseName("README")).toBe("README");
  });

  it("should preserve hidden filenames", () => {
    expect(getBaseName(".gitignore")).toBe(".gitignore");
  });

  it("should handle an empty filename", () => {
    expect(getBaseName("")).toBe("");
  });
});

describe("getMimeType", () => {
  it.each([
    ["README.md", "text/markdown"],
    ["document.txt", "text/plain"],
    ["data.json", "application/json"],
    ["page.html", "text/html"],
    ["report.pdf", "application/pdf"],
    ["archive.zip", "application/zip"],
    ["image.png", "image/png"],
    ["photo.jpg", "image/jpeg"],
    ["photo.jpeg", "image/jpeg"],
    ["image.svg", "image/svg+xml"],
    ["script.js", "text/javascript"],
    ["styles.css", "text/css"],
    ["document.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ])("should return the correct MIME type for %s", (fileName, expected) => {
    expect(getMimeType(fileName)).toBe(expected);
  });

  it("should return the default fallback for an unknown extension", () => {
    expect(getMimeType("file.xyz")).toBe("application/octet-stream");
  });

  it("should support a custom fallback", () => {
    expect(getMimeType("file.xyz", "custom/type")).toBe("custom/type");
  });

  it("should handle filenames without extensions", () => {
    expect(getMimeType("README")).toBe("application/octet-stream");
  });
});

describe("formatFileSize", () => {
  it("should format zero bytes", () => {
    expect(formatFileSize(0)).toBe("0 Bytes");
  });

  it("should format bytes", () => {
    expect(formatFileSize(512)).toBe("512 Bytes");
  });

  it("should format kilobytes", () => {
    expect(formatFileSize(1024)).toBe("1 KB");
  });

  it("should format megabytes", () => {
    expect(formatFileSize(1024 * 1024)).toBe("1 MB");
  });

  it("should format gigabytes", () => {
    expect(formatFileSize(1024 ** 3)).toBe("1 GB");
  });

  it("should format fractional sizes to two decimal places", () => {
    expect(formatFileSize(1536)).toBe("1.5 KB");
  });

  it("should format terabytes", () => {
    expect(formatFileSize(1024 ** 4)).toBe("1 TB");
  });

  it("should cap the unit at TB for larger values", () => {
    expect(formatFileSize(1024 ** 5)).toBe("1024 TB");
  });

  it("should return zero bytes for negative values", () => {
    expect(formatFileSize(-100)).toBe("0 Bytes");
  });

  it("should return zero bytes for Infinity", () => {
    expect(formatFileSize(Infinity)).toBe("0 Bytes");
  });

  it("should return zero bytes for NaN", () => {
    expect(formatFileSize(NaN)).toBe("0 Bytes");
  });
});

describe("getFileMetadata", () => {
  it("should return complete file metadata", () => {
    const timestamp = 1700000000000;
    const file = createFile("README.md", {
      type: "text/markdown",
      size: 1024,
      lastModified: timestamp,
    });

    expect(getFileMetadata(file)).toEqual({
      name: "README.md",
      extension: "md",
      baseName: "README",
      size: 1024,
      formattedSize: "1 KB",
      mimeType: "text/markdown",
      lastModified: timestamp,
      lastModifiedDate: new Date(timestamp),
    });
  });

  it("should infer MIME type when the file type is empty", () => {
    const file = createFile("document.pdf");

    expect(getFileMetadata(file).mimeType).toBe("application/pdf");
  });

  it("should prefer the file's declared MIME type", () => {
    const file = createFile("document.pdf", {
      type: "custom/document",
    });

    expect(getFileMetadata(file).mimeType).toBe("custom/document");
  });

  it("should return an empty extension for extensionless files", () => {
    const file = createFile("README");

    expect(getFileMetadata(file).extension).toBe("");
    expect(getFileMetadata(file).baseName).toBe("README");
  });
});

describe("hasAllowedExtension", () => {
  it("should return true for an allowed extension", () => {
    expect(hasAllowedExtension("README.md", ["md", "txt"])).toBe(true);
  });

  it("should support extensions with leading dots", () => {
    expect(hasAllowedExtension("README.md", [".md", ".txt"])).toBe(true);
  });

  it("should compare extensions case-insensitively", () => {
    expect(hasAllowedExtension("README.MD", ["MD"])).toBe(true);
  });

  it("should return false for a disallowed extension", () => {
    expect(hasAllowedExtension("image.png", ["md", "txt"])).toBe(false);
  });

  it("should return false for an empty allowed list", () => {
    expect(hasAllowedExtension("README.md", [])).toBe(false);
  });

  it("should return false for a filename without an extension", () => {
    expect(hasAllowedExtension("README", ["md"])).toBe(false);
  });
});

describe("isImageFile", () => {
  it("should identify PNG images", () => {
    expect(isImageFile(createFile("image.png", { type: "image/png" }))).toBe(true);
  });

  it("should identify JPEG images", () => {
    expect(isImageFile(createFile("image.jpg", { type: "image/jpeg" }))).toBe(true);
  });

  it("should identify SVG images", () => {
    expect(isImageFile(createFile("image.svg", { type: "image/svg+xml" }))).toBe(true);
  });

  it("should return false for non-image files", () => {
    expect(isImageFile(createFile("README.md", { type: "text/markdown" }))).toBe(false);
  });

  it("should return false when MIME type is empty", () => {
    expect(isImageFile(createFile("image.png"))).toBe(false);
  });
});

describe("isTextFile", () => {
  it("should identify files with text MIME types", () => {
    expect(isTextFile(createFile("notes.txt", { type: "text/plain" }))).toBe(true);
  });

  it("should identify JSON files by extension", () => {
    expect(isTextFile(createFile("data.json"))).toBe(true);
  });

  it("should identify XML files by extension", () => {
    expect(isTextFile(createFile("data.xml"))).toBe(true);
  });

  it("should identify JavaScript files by extension", () => {
    expect(isTextFile(createFile("app.javascript"))).toBe(true);
  });

  it("should identify TypeScript files by extension", () => {
    expect(isTextFile(createFile("app.typescript"))).toBe(true);
  });

  it("should return false for binary files", () => {
    expect(isTextFile(createFile("image.png", { type: "image/png" }))).toBe(false);
  });

  it("should return false for unknown files with no text MIME type", () => {
    expect(isTextFile(createFile("file.bin"))).toBe(false);
  });
});

describe("isMarkdownFile", () => {
  it("should identify .md files", () => {
    expect(isMarkdownFile(createFile("README.md"))).toBe(true);
  });

  it("should identify .markdown files", () => {
    expect(isMarkdownFile(createFile("README.markdown"))).toBe(true);
  });

  it("should compare extensions case-insensitively", () => {
    expect(isMarkdownFile(createFile("README.MD"))).toBe(true);
  });

  it("should reject non-Markdown files", () => {
    expect(isMarkdownFile(createFile("README.txt"))).toBe(false);
  });
});

describe("isDOCXFile", () => {
  it("should identify DOCX files", () => {
    expect(isDOCXFile(createFile("document.docx"))).toBe(true);
  });

  it("should compare extensions case-insensitively", () => {
    expect(isDOCXFile(createFile("document.DOCX"))).toBe(true);
  });

  it("should reject other file types", () => {
    expect(isDOCXFile(createFile("document.doc"))).toBe(false);
  });
});

describe("createSafeFileName", () => {
  it("should replace unsafe filename characters", () => {
    expect(createSafeFileName('my<file>:"name?.md')).toBe("my-file----name-.md");
  });

  it("should replace whitespace with hyphens", () => {
    expect(createSafeFileName("my project README.md")).toBe("my-project-README.md");
  });

  it("should collapse consecutive hyphens", () => {
    expect(createSafeFileName("my---project.md")).toBe("my-project.md");
  });

  it("should trim surrounding whitespace", () => {
    expect(createSafeFileName("  README.md  ")).toBe("README.md");
  });

  it("should remove trailing dots and spaces", () => {
    expect(createSafeFileName("README.md...")).toBe("README.md");
  });

  it("should use the default fallback for an empty filename", () => {
    expect(createSafeFileName("   ")).toBe("untitled");
  });

  it("should support a custom fallback", () => {
    expect(createSafeFileName("", "new-file")).toBe("new-file");
  });
});

describe("changeFileExtension", () => {
  it("should replace an existing extension", () => {
    expect(changeFileExtension("README.txt", "md")).toBe("README.md");
  });

  it("should support extensions with a leading dot", () => {
    expect(changeFileExtension("README.txt", ".md")).toBe("README.md");
  });

  it("should add an extension to a filename without one", () => {
    expect(changeFileExtension("README", "md")).toBe("README.md");
  });

  it("should remove the extension when the new extension is empty", () => {
    expect(changeFileExtension("README.md", "")).toBe("README");
  });

  it("should remove the extension when the new extension is only a dot", () => {
    expect(changeFileExtension("README.md", ".")).toBe("README");
  });

  it("should preserve earlier dots in the filename", () => {
    expect(changeFileExtension("archive.tar.gz", "zip")).toBe("archive.tar.zip");
  });
});

describe("getFileExtensionInfo", () => {
  it("should return information for a supported extension", () => {
    expect(getFileExtensionInfo("md")).toEqual({
      extension: "md",
      mimeType: "text/markdown",
      description: "Markdown document",
    });
  });

  it("should support extensions with leading dots", () => {
    expect(getFileExtensionInfo(".pdf")).toEqual({
      extension: "pdf",
      mimeType: "application/pdf",
      description: "PDF document",
    });
  });

  it("should normalize extension casing", () => {
    expect(getFileExtensionInfo("PNG")).toEqual({
      extension: "png",
      mimeType: "image/png",
      description: "PNG image",
    });
  });

  it("should return null for unsupported extensions", () => {
    expect(getFileExtensionInfo("unknown")).toBeNull();
  });

  it("should use the generic description when no description is defined", () => {
    expect(getFileExtensionInfo("xml")).toEqual({
      extension: "xml",
      mimeType: "application/xml",
      description: "File",
    });
  });
});

describe("isWithinFileSizeLimit", () => {
  it("should accept a file smaller than the limit", () => {
    const file = createFile("small.txt", { size: 1024 });

    expect(isWithinFileSizeLimit(file, 1)).toBe(true);
  });

  it("should accept a file exactly at the limit", () => {
    const file = createFile("limit.txt", {
      size: 1024 * 1024,
    });

    expect(isWithinFileSizeLimit(file, 1)).toBe(true);
  });

  it("should reject a file larger than the limit", () => {
    const file = createFile("large.txt", {
      size: 2 * 1024 * 1024,
    });

    expect(isWithinFileSizeLimit(file, 1)).toBe(false);
  });

  it("should accept an empty file with a zero MB limit", () => {
    const file = createFile("empty.txt");

    expect(isWithinFileSizeLimit(file, 0)).toBe(true);
  });

  it("should reject a non-empty file with a zero MB limit", () => {
    const file = createFile("file.txt", { size: 1 });

    expect(isWithinFileSizeLimit(file, 0)).toBe(false);
  });

  it("should reject negative limits", () => {
    expect(isWithinFileSizeLimit(createFile("file.txt"), -1)).toBe(false);
  });

  it("should reject Infinity", () => {
    expect(isWithinFileSizeLimit(createFile("file.txt"), Infinity)).toBe(false);
  });

  it("should reject NaN", () => {
    expect(isWithinFileSizeLimit(createFile("file.txt"), NaN)).toBe(false);
  });
});

describe("generateUniqueFileName", () => {
  it("should return the original name when it does not exist", () => {
    expect(generateUniqueFileName("README.md", ["notes.txt"])).toBe("README.md");
  });

  it("should append -1 when the filename already exists", () => {
    expect(generateUniqueFileName("README.md", ["README.md"])).toBe("README-1.md");
  });

  it("should increment the suffix until a unique name is found", () => {
    expect(
      generateUniqueFileName("README.md", [
        "README.md",
        "README-1.md",
        "README-2.md",
      ])
    ).toBe("README-3.md");
  });

  it("should compare existing filenames case-insensitively", () => {
    expect(generateUniqueFileName("README.md", ["readme.md"])).toBe("README-1.md");
  });

  it("should handle filenames without extensions", () => {
    expect(generateUniqueFileName("README", ["README"])).toBe("README-1");
  });

  it("should preserve earlier dots in filenames", () => {
    expect(
      generateUniqueFileName("archive.tar.gz", ["archive.tar.gz"])
    ).toBe("archive.tar-1.gz");
  });

  it("should handle an empty existing names list", () => {
    expect(generateUniqueFileName("README.md", [])).toBe("README.md");
  });
});
