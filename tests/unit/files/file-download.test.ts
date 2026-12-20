
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  sanitizeFileName,
  createDownloadBlob,
  downloadBlob,
  downloadFile,
  downloadTextFile,
  downloadJSONFile,
  downloadMarkdownFile,
  downloadMultipleFiles,
} from "@/lib/files/file-downloader";

describe("file-downloader", () => {
  beforeEach(() => {
    vi.useFakeTimers();

    vi.stubGlobal(
      "URL",
      Object.assign(class {}, {
        createObjectURL: vi.fn().mockReturnValue("blob:test-url"),
        revokeObjectURL: vi.fn(),
      })
    );

    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      () => {}
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // -----------------------------------------
  // sanitizeFileName
  // -----------------------------------------

  describe("sanitizeFileName", () => {
    it("should preserve a valid filename", () => {
      expect(sanitizeFileName("README.md")).toBe("README.md");
    });

    it("should replace invalid filesystem characters", () => {
      expect(sanitizeFileName('my<file>:"/\\|?*.txt')).toBe(
        "my-file---------.txt"
      );
    });

    it("should remove trailing dots and spaces", () => {
      expect(sanitizeFileName("file.txt... ")).toBe("file.txt");
    });

    it("should trim leading and trailing whitespace", () => {
      expect(sanitizeFileName("  README.md  ")).toBe("README.md");
    });

    it("should return download for an empty filename", () => {
      expect(sanitizeFileName("")).toBe("download");
    });

    it("should return download when sanitization produces an empty string", () => {
      expect(sanitizeFileName("...")).toBe("download");
    });
  });

  // -----------------------------------------
  // createDownloadBlob
  // -----------------------------------------

  describe("createDownloadBlob", () => {
    it("should convert a string into a Blob", () => {
      const blob = createDownloadBlob("Hello World");

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe("application/octet-stream;charset=utf-8");
    });

    it("should use the provided MIME type", () => {
      const blob = createDownloadBlob("Hello", "text/plain");

      expect(blob.type).toBe("text/plain;charset=utf-8");
    });

    it("should preserve a MIME type that already contains charset", () => {
      const blob = createDownloadBlob(
        "Hello",
        "text/plain;charset=iso-8859-1"
      );

      expect(blob.type).toBe("text/plain;charset=iso-8859-1");
    });

    it("should use a custom charset", () => {
      const blob = createDownloadBlob(
        "Hello",
        "text/plain",
        "utf-16"
      );

      expect(blob.type).toBe("text/plain;charset=utf-16");
    });

    it("should return an existing Blob unchanged", () => {
      const originalBlob = new Blob(["Hello"], {
        type: "text/plain",
      });

      const result = createDownloadBlob(originalBlob);

      expect(result).toBe(originalBlob);
    });

    it("should convert an ArrayBuffer into a Blob", async () => {
      const buffer = new TextEncoder().encode("Hello").buffer;
      const blob = createDownloadBlob(buffer);

      expect(blob).toBeInstanceOf(Blob);
      expect(await blob.text()).toBe("Hello");
    });

    it("should convert a Uint8Array into a Blob", async () => {
      const bytes = new TextEncoder().encode("Hello");
      const blob = createDownloadBlob(bytes);

      expect(blob).toBeInstanceOf(Blob);
      expect(await blob.text()).toBe("Hello");
    });
  });

  // -----------------------------------------
  // downloadBlob
  // -----------------------------------------

  describe("downloadBlob", () => {
    it("should successfully trigger a browser download", () => {
      const blob = new Blob(["Hello"]);
      const result = downloadBlob(blob, "test.txt");

      expect(result).toEqual({
        success: true,
        fileName: "test.txt",
        error: null,
      });

      expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
      expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    });

    it("should sanitize the filename before downloading", () => {
      const blob = new Blob(["Hello"]);
      const result = downloadBlob(blob, "test?.txt");

      expect(result.fileName).toBe("test-.txt");
    });

    it("should revoke the object URL after the default delay", () => {
      downloadBlob(new Blob(["Hello"]), "test.txt");

      expect(URL.revokeObjectURL).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1000);

      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-url");
    });

    it("should use a custom revoke delay", () => {
      downloadBlob(new Blob(["Hello"]), "test.txt", {
        revokeDelay: 2000,
      });

      vi.advanceTimersByTime(1999);
      expect(URL.revokeObjectURL).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-url");
    });

    it("should not revoke the object URL when autoRevoke is false", () => {
      downloadBlob(new Blob(["Hello"]), "test.txt", {
        autoRevoke: false,
      });

      vi.advanceTimersByTime(2000);

      expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    });

    it("should clamp a negative revoke delay to zero", () => {
      downloadBlob(new Blob(["Hello"]), "test.txt", {
        revokeDelay: -100,
      });

      vi.advanceTimersByTime(0);

      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-url");
    });

    it("should return a failure result when object URL creation fails", () => {
      vi.mocked(URL.createObjectURL).mockImplementation(() => {
        throw new Error("URL creation failed");
      });

      const result = downloadBlob(new Blob(["Hello"]), "test.txt");

      expect(result).toEqual({
        success: false,
        fileName: "test.txt",
        error: "URL creation failed",
      });
    });

    it("should return a failure result for an invalid Blob", () => {
      const result = downloadBlob(
        "not a blob" as unknown as Blob,
        "test.txt"
      );

      expect(result).toEqual({
        success: false,
        fileName: "test.txt",
        error: "Invalid Blob provided.",
      });
    });
  });

  // -----------------------------------------
  // downloadFile
  // -----------------------------------------

  describe("downloadFile", () => {
    it("should download string content successfully", async () => {
      const result = downloadFile({
        fileName: "test.txt",
        content: "Hello World",
        mimeType: "text/plain",
      });

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("test.txt");
      expect(result.error).toBeNull();
    });

    it("should reject an empty filename", () => {
      const result = downloadFile({
        fileName: "   ",
        content: "Hello",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Filename cannot be empty.");
    });

    it("should support Blob content", () => {
      const blob = new Blob(["Hello"]);

      const result = downloadFile({
        fileName: "test.txt",
        content: blob,
      });

      expect(result.success).toBe(true);
    });

    it("should support ArrayBuffer content", () => {
      const buffer = new TextEncoder().encode("Hello").buffer;

      const result = downloadFile({
        fileName: "test.txt",
        content: buffer,
      });

      expect(result.success).toBe(true);
    });

    it("should support Uint8Array content", () => {
      const bytes = new TextEncoder().encode("Hello");

      const result = downloadFile({
        fileName: "test.txt",
        content: bytes,
      });

      expect(result.success).toBe(true);
    });

    it("should pass download options correctly", () => {
      const result = downloadFile({
        fileName: "test.txt",
        content: "Hello",
        autoRevoke: false,
      });

      expect(result.success).toBe(true);

      vi.advanceTimersByTime(2000);

      expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    });
  });

  // -----------------------------------------
  // downloadTextFile
  // -----------------------------------------

  describe("downloadTextFile", () => {
    it("should download a text file successfully", () => {
      const result = downloadTextFile("Hello World", "notes.txt");

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("notes.txt");
    });

    it("should support a custom MIME type", () => {
      const result = downloadTextFile(
        "Hello",
        "data.csv",
        "text/csv"
      );

      expect(result.success).toBe(true);
    });
  });

  // -----------------------------------------
  // downloadJSONFile
  // -----------------------------------------

  describe("downloadJSONFile", () => {
    it("should download formatted JSON successfully", () => {
      const data = {
        name: "ReadmeKit",
        version: 1,
      };

      const result = downloadJSONFile(data);

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("data.json");
    });

    it("should support a custom filename", () => {
      const result = downloadJSONFile(
        { message: "Hello" },
        "custom.json"
      );

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("custom.json");
    });

    it("should return an error when data cannot be converted to JSON", () => {
      const result = downloadJSONFile(undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe("Data cannot be converted to JSON.");
    });

    it("should serialize arrays correctly", () => {
      const result = downloadJSONFile([1, 2, 3]);

      expect(result.success).toBe(true);
    });
  });

  // -----------------------------------------
  // downloadMarkdownFile
  // -----------------------------------------

  describe("downloadMarkdownFile", () => {
    it("should download a Markdown file successfully", () => {
      const result = downloadMarkdownFile("# Hello World");

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("README.md");
    });

    it("should support a custom Markdown filename", () => {
      const result = downloadMarkdownFile(
        "# ReadmeKit",
        "custom-readme.md"
      );

      expect(result.success).toBe(true);
      expect(result.fileName).toBe("custom-readme.md");
    });
  });

  // -----------------------------------------
  // downloadMultipleFiles
  // -----------------------------------------

  describe("downloadMultipleFiles", () => {
    it("should download multiple files individually", () => {
      const results = downloadMultipleFiles([
        {
          fileName: "first.txt",
          content: "First file",
        },
        {
          fileName: "second.md",
          content: "# Second file",
          mimeType: "text/markdown",
        },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].success).toBe(true);
      expect(results[0].fileName).toBe("first.txt");
      expect(results[1].success).toBe(true);
      expect(results[1].fileName).toBe("second.md");
    });

    it("should return an empty array when no files are provided", () => {
      const results = downloadMultipleFiles([]);

      expect(results).toEqual([]);
    });

    it("should preserve individual file results", () => {
      const results = downloadMultipleFiles([
        {
          fileName: "valid.txt",
          content: "Hello",
        },
        {
          fileName: "   ",
          content: "Invalid filename",
        },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[1].error).toBe("Filename cannot be empty.");
    });
  });
});
