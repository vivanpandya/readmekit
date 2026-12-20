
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
  content = "Hello",
  type = "text/plain",
  lastModified = 1700000000000
): File {
  return new File([content], name, {
    type,
    lastModified,
  });
}

describe("file-utils", () => {
  // -----------------------------------------
  // getExtension
  // -----------------------------------------

  describe("getExtension", () => {
    it("should extract the file extension", () => {
      expect(getExtension("README.md")).toBe("md");
    });

    it("should convert the extension to lowercase", () => {
      expect(getExtension("DOCUMENT.PDF")).toBe("pdf");
    });

    it("should handle filenames with multiple dots", () => {
      expect(getExtension("archive.backup.json")).toBe("json");
    });

    it("should return an empty string when no extension exists", () => {
      expect(getExtension("README")).toBe("");
    });

    it("should return an empty string for hidden files", () => {
      expect(getExtension(".env")).toBe("");
    });

    it("should return an empty string when the filename ends with a dot", () => {
      expect(getExtension("document.")).toBe("");
    });

    it("should trim whitespace before extracting the extension", () => {
      expect(getExtension("  README.md  ")).toBe("md");
    });

    it("should handle an empty filename", () => {
      expect(getExtension("")).toBe("");
    });
  });

  // -----------------------------------------
  // getBaseName
  // -----------------------------------------

  describe("getBaseName", () => {
    it("should remove the file extension", () => {
      expect(getBaseName("README.md")).toBe("README");
    });

    it("should preserve multiple dots in the basename", () => {
      expect(getBaseName("archive.backup.json")).toBe(
        "archive.backup"
      );
    });

    it("should return the original name when no extension exists", () => {
      expect(getBaseName("README")).toBe("README");
    });

    it("should preserve a hidden filename", () => {
      expect(getBaseName(".env")).toBe(".env");
    });

    it("should trim surrounding whitespace", () => {
      expect(getBaseName("  README.md  ")).toBe("README");
    });

    it("should handle an empty filename", () => {
      expect(getBaseName("")).toBe("");
    });
  });

  // -----------------------------------------
  // getMimeType
  // -----------------------------------------

  describe("getMimeType", () => {
    it.each([
      ["notes.txt", "text/plain"],
      ["README.md", "text/markdown"],
      ["README.markdown", "text/markdown"],
      ["data.csv", "text/csv"],
      ["data.tsv", "text/tab-separated-values"],
      ["page.html", "text/html"],
      ["page.htm", "text/html"],
      ["data.json", "application/json"],
      [
        "document.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      ["document.pdf", "application/pdf"],
      ["archive.zip", "application/zip"],
      ["image.svg", "image/svg+xml"],
      ["image.png", "image/png"],
      ["image.jpg", "image/jpeg"],
      ["image.jpeg", "image/jpeg"],
      ["image.gif", "image/gif"],
      ["image.webp", "image/webp"],
      ["data.xml", "application/xml"],
      ["script.js", "text/javascript"],
      ["script.ts", "text/typescript"],
      ["style.css", "text/css"],
    ])("should detect MIME type for %s", (fileName, mimeType) => {
      expect(getMimeType(fileName)).toBe(mimeType);
    });

    it("should return the default fallback for unknown extensions", () => {
      expect(getMimeType("file.xyz")).toBe(
        "application/octet-stream"
      );
    });

    it("should support a custom fallback MIME type", () => {
      expect(
        getMimeType("file.xyz", "application/custom")
      ).toBe("application/custom");
    });
  });

  // -----------------------------------------
  // formatFileSize
  // -----------------------------------------

  describe("formatFileSize", () => {
    it("should format zero bytes", () => {
      expect(formatFileSize(0)).toBe("0 Bytes");
    });

    it("should format bytes", () => {
      expect(formatFileSize(500)).toBe("500 Bytes");
    });

    it("should format kilobytes", () => {
      expect(formatFileSize(1024)).toBe("1 KB");
    });

    it("should format megabytes", () => {
      expect(formatFileSize(1024 * 1024)).toBe("1 MB");
    });

    it("should format gigabytes", () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe("1 GB");
    });

    it("should format terabytes", () => {
      expect(formatFileSize(1024 ** 4)).toBe("1 TB");
    });

    it("should round the result to two decimal places", () => {
      expect(formatFileSize(1536)).toBe("1.5 KB");
    });

    it("should handle negative values", () => {
      expect(formatFileSize(-100)).toBe("0 Bytes");
    });

    it("should handle NaN", () => {
      expect(formatFileSize(Number.NaN)).toBe("0 Bytes");
    });

    it("should handle Infinity", () => {
      expect(formatFileSize(Infinity)).toBe("0 Bytes");
    });
  });

  // -----------------------------------------
  // getFileMetadata
  // -----------------------------------------

  describe("getFileMetadata", () => {
    it("should return complete file metadata", () => {
      const file = createFile(
        "README.md",
        "# Hello",
        "text/markdown"
      );

      const metadata = getFileMetadata(file);

      expect(metadata).toEqual({
        name: "README.md",
        extension: "md",
        baseName: "README",
        size: file.size,
        formattedSize: "7 Bytes",
        mimeType: "text/markdown",
        lastModified: file.lastModified,
        lastModifiedDate: new Date(file.lastModified),
      });
    });

    it("should use the file MIME type when available", () => {
      const file = createFile(
        "data.json",
        "{}",
        "application/json"
      );

      expect(getFileMetadata(file).mimeType).toBe(
        "application/json"
      );
    });

    it("should detect MIME type from the extension when file MIME type is empty", () => {
      const file = createFile("data.json", "{}", "");

      expect(getFileMetadata(file).mimeType).toBe(
        "application/json"
      );
    });

    it("should use the fallback MIME type for unknown extensions", () => {
      const file = createFile("data.xyz", "Hello", "");

      expect(getFileMetadata(file).mimeType).toBe(
        "application/octet-stream"
      );
    });

    it("should return the correct last modified date", () => {
      const timestamp = 1700000000000;
      const file = createFile("notes.txt", "Hello", "text/plain", timestamp);

      expect(getFileMetadata(file).lastModifiedDate).toEqual(
        new Date(timestamp)
      );
    });
  });

  // -----------------------------------------
  // hasAllowedExtension
  // -----------------------------------------

  describe("hasAllowedExtension", () => {
    it("should return true for an allowed extension", () => {
      expect(
        hasAllowedExtension("README.md", ["md", "txt"])
      ).toBe(true);
    });

    it("should support extensions with leading dots", () => {
      expect(
        hasAllowedExtension("README.md", [".md", ".txt"])
      ).toBe(true);
    });

    it("should compare extensions case-insensitively", () => {
      expect(
        hasAllowedExtension("README.MD", [".MD"])
      ).toBe(true);
    });

    it("should return false for a disallowed extension", () => {
      expect(
        hasAllowedExtension("image.png", ["md", "txt"])
      ).toBe(false);
    });

    it("should return false when the filename has no extension", () => {
      expect(
        hasAllowedExtension("README", ["md", "txt"])
      ).toBe(false);
    });

    it("should return false for an empty allowed extensions list", () => {
      expect(hasAllowedExtension("README.md", [])).toBe(false);
    });
  });

  // -----------------------------------------
  // isImageFile
  // -----------------------------------------

  describe("isImageFile", () => {
    it("should identify PNG files", () => {
      expect(
        isImageFile(createFile("image.png", "image", "image/png"))
      ).toBe(true);
    });

    it("should identify JPEG files", () => {
      expect(
        isImageFile(createFile("image.jpg", "image", "image/jpeg"))
      ).toBe(true);
    });

    it("should return false for text files", () => {
      expect(isImageFile(createFile("notes.txt"))).toBe(false);
    });

    it("should return false when the MIME type is empty", () => {
      expect(isImageFile(createFile("image.png", "image", ""))).toBe(
        false
      );
    });
  });

  // -----------------------------------------
  // isTextFile
  // -----------------------------------------

  describe("isTextFile", () => {
    it("should identify files with text MIME types", () => {
      expect(
        isTextFile(createFile("notes.txt", "Hello", "text/plain"))
      ).toBe(true);
    });

    it("should identify JSON files by extension", () => {
      expect(isTextFile(createFile("data.json", "{}", ""))).toBe(
        true
      );
    });

    it("should identify XML files by extension", () => {
      expect(isTextFile(createFile("data.xml", "<root/>", ""))).toBe(
        true
      );
    });

    it("should identify JavaScript files by extension", () => {
      expect(isTextFile(createFile("app.javascript", "", ""))).toBe(
        true
      );
    });

    it("should identify TypeScript files by extension", () => {
      expect(isTextFile(createFile("app.typescript", "", ""))).toBe(
        true
      );
    });

    it("should return false for image files", () => {
      expect(
        isTextFile(createFile("image.png", "image", "image/png"))
      ).toBe(false);
    });

    it("should return false for an unknown binary file", () => {
      expect(isTextFile(createFile("archive.bin", "", ""))).toBe(
        false
      );
    });
  });

  // -----------------------------------------
  // isMarkdownFile
  // -----------------------------------------

  describe("isMarkdownFile", () => {
    it("should identify .md files", () => {
      expect(isMarkdownFile(createFile("README.md"))).toBe(true);
    });

    it("should identify .markdown files", () => {
      expect(isMarkdownFile(createFile("README.markdown"))).toBe(
        true
      );
    });

    it("should handle uppercase extensions", () => {
      expect(isMarkdownFile(createFile("README.MD"))).toBe(true);
    });

    it("should reject non-Markdown files", () => {
      expect(isMarkdownFile(createFile("notes.txt"))).toBe(false);
    });
  });

  // -----------------------------------------
  // isDOCXFile
  // -----------------------------------------

  describe("isDOCXFile", () => {
    it("should identify DOCX files", () => {
      expect(isDOCXFile(createFile("document.docx"))).toBe(true);
    });

    it("should handle uppercase extensions", () => {
      expect(isDOCXFile(createFile("document.DOCX"))).toBe(true);
    });

    it("should reject other document formats", () => {
      expect(isDOCXFile(createFile("document.pdf"))).toBe(false);
    });
  });

  // -----------------------------------------
  // createSafeFileName
  // -----------------------------------------

  describe("createSafeFileName", () => {
    it("should preserve a valid filename", () => {
      expect(createSafeFileName("README.md")).toBe("README.md");
    });

    it("should replace invalid filesystem characters", () => {
      expect(createSafeFileName('my<file>:"/\\|?*.txt')).toBe(
        "my-file---------.txt"
      );
    });

    it("should replace whitespace with hyphens", () => {
      expect(createSafeFileName("my readme file.md")).toBe(
        "my-readme-file.md"
      );
    });

    it("should collapse consecutive hyphens", () => {
      expect(createSafeFileName("my---file.md")).toBe(
        "my-file.md"
      );
    });

    it("should remove trailing dots", () => {
      expect(createSafeFileName("README...")).toBe("README");
    });

    it("should use the default fallback for an empty filename", () => {
      expect(createSafeFileName("")).toBe("untitled");
    });

    it("should support a custom fallback", () => {
      expect(createSafeFileName("   ", "new-file")).toBe("new-file");
    });

    it("should replace control characters", () => {
      expect(createSafeFileName("file\u0001name.txt")).toBe(
        "file-name.txt"
      );
    });
  });

  // -----------------------------------------
  // changeFileExtension
  // -----------------------------------------

  describe("changeFileExtension", () => {
    it("should replace an existing extension", () => {
      expect(changeFileExtension("README.txt", "md")).toBe(
        "README.md"
      );
    });

    it("should support a leading dot in the new extension", () => {
      expect(changeFileExtension("README.txt", ".md")).toBe(
        "README.md"
      );
    });

    it("should append an extension when none exists", () => {
      expect(changeFileExtension("README", "md")).toBe(
        "README.md"
      );
    });

    it("should preserve the basename with multiple dots", () => {
      expect(changeFileExtension("backup.old.txt", "json")).toBe(
        "backup.old.json"
      );
    });

    it("should remove the extension when the new extension is empty", () => {
      expect(changeFileExtension("README.md", "")).toBe("README");
    });

    it("should preserve the supplied extension casing", () => {
      expect(changeFileExtension("README.txt", "MD")).toBe(
        "README.MD"
      );
    });
  });

  // -----------------------------------------
  // getFileExtensionInfo
  // -----------------------------------------

  describe("getFileExtensionInfo", () => {
    it("should return information for a known extension", () => {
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

    it("should normalize extensions to lowercase", () => {
      expect(getFileExtensionInfo(".JSON")).toEqual({
        extension: "json",
        mimeType: "application/json",
        description: "JSON data file",
      });
    });

    it("should use the generic description when no description is defined", () => {
      expect(getFileExtensionInfo("xml")).toEqual({
        extension: "xml",
        mimeType: "application/xml",
        description: "File",
      });
    });

    it("should return null for an unsupported extension", () => {
      expect(getFileExtensionInfo("xyz")).toBeNull();
    });
  });

  // -----------------------------------------
  // isWithinFileSizeLimit
  // -----------------------------------------

  describe("isWithinFileSizeLimit", () => {
    it("should accept a file within the size limit", () => {
      const file = createFile("notes.txt", "Hello");

      expect(isWithinFileSizeLimit(file, 1)).toBe(true);
    });

    it("should accept a file exactly at the size limit", () => {
      const file = {
        name: "large.txt",
        size: 2 * 1024 * 1024,
      } as File;

      expect(isWithinFileSizeLimit(file, 2)).toBe(true);
    });

    it("should reject a file exceeding the size limit", () => {
      const file = {
        name: "large.txt",
        size: 3 * 1024 * 1024,
      } as File;

      expect(isWithinFileSizeLimit(file, 2)).toBe(false);
    });

    it("should reject a negative maximum size", () => {
      const file = createFile("notes.txt");

      expect(isWithinFileSizeLimit(file, -1)).toBe(false);
    });

    it("should reject NaN as the maximum size", () => {
      const file = createFile("notes.txt");

      expect(isWithinFileSizeLimit(file, Number.NaN)).toBe(false);
    });

    it("should reject Infinity as the maximum size", () => {
      const file = createFile("notes.txt");

      expect(isWithinFileSizeLimit(file, Infinity)).toBe(false);
    });

    it("should accept an empty file with a zero size limit", () => {
      const file = createFile("empty.txt", "");

      expect(isWithinFileSizeLimit(file, 0)).toBe(true);
    });
  });

  // -----------------------------------------
  // generateUniqueFileName
  // -----------------------------------------

  describe("generateUniqueFileName", () => {
    it("should return the original filename when it does not exist", () => {
      expect(
        generateUniqueFileName("README.md", ["notes.txt"])
      ).toBe("README.md");
    });

    it("should append -1 when the filename already exists", () => {
      expect(
        generateUniqueFileName("README.md", ["README.md"])
      ).toBe("README-1.md");
    });

    it("should increment the suffix until a unique filename is found", () => {
      expect(
        generateUniqueFileName("README.md", [
          "README.md",
          "README-1.md",
          "README-2.md",
        ])
      ).toBe("README-3.md");
    });

    it("should compare existing filenames case-insensitively", () => {
      expect(
        generateUniqueFileName("README.md", ["readme.md"])
      ).toBe("README-1.md");
    });

    it("should handle filenames without extensions", () => {
      expect(
        generateUniqueFileName("README", [
          "README",
          "README-1",
        ])
      ).toBe("README-2");
    });

    it("should preserve the basename when generating a unique name", () => {
      expect(
        generateUniqueFileName("archive.backup.zip", [
          "archive.backup.zip",
        ])
      ).toBe("archive.backup-1.zip");
    });

    it("should handle an empty existing filenames list", () => {
      expect(generateUniqueFileName("README.md", [])).toBe(
        "README.md"
      );
    });

    it("should handle an empty filename", () => {
      expect(generateUniqueFileName("", [""])).toBe("-1");
    });
  });
});
