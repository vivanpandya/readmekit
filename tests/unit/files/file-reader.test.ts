
import { describe, it, expect } from "vitest";

import {
  getFileExtension,
  detectFileType,
  validateFile,
  readFileAsText,
  readFileAsArrayBuffer,
  readFileAsDataURL,
  readFile,
  readJSONFile,
  readMarkdownFile,
  readTextFile,
} from "@/lib/files/file-reader";

// Helper to create browser File objects
function createFile(
  content: string,
  fileName: string,
  mimeType = "text/plain"
): File {
  return new File([content], fileName, { type: mimeType });
}

describe("file-reader", () => {
  // -----------------------------------------
  // getFileExtension
  // -----------------------------------------

  describe("getFileExtension", () => {
    it("should extract a file extension", () => {
      expect(getFileExtension("document.txt")).toBe("txt");
    });

    it("should convert the extension to lowercase", () => {
      expect(getFileExtension("README.MD")).toBe("md");
    });

    it("should return an empty string for a filename without an extension", () => {
      expect(getFileExtension("README")).toBe("");
    });

    it("should return an empty string for hidden filenames", () => {
      expect(getFileExtension(".env")).toBe("");
    });

    it("should extract the last extension from filenames with multiple dots", () => {
      expect(getFileExtension("archive.backup.json")).toBe("json");
    });

    it("should return an empty string for an empty filename", () => {
      expect(getFileExtension("")).toBe("");
    });
  });

  // -----------------------------------------
  // detectFileType
  // -----------------------------------------

  describe("detectFileType", () => {
    it.each([
      ["notes.txt", "text"],
      ["README.md", "markdown"],
      ["README.markdown", "markdown"],
      ["data.csv", "csv"],
      ["data.tsv", "tsv"],
      ["page.html", "html"],
      ["page.htm", "html"],
      ["data.json", "json"],
      ["document.docx", "docx"],
    ] as const)("should detect %s as %s", (fileName, expected) => {
      expect(detectFileType(fileName)).toBe(expected);
    });

    it("should return unknown for unsupported extensions", () => {
      expect(detectFileType("image.png")).toBe("unknown");
    });

    it("should return unknown for filenames without extensions", () => {
      expect(detectFileType("README")).toBe("unknown");
    });
  });

  // -----------------------------------------
  // validateFile
  // -----------------------------------------

  describe("validateFile", () => {
    it("should validate a supported non-empty file", () => {
      const file = createFile("Hello", "notes.txt");

      expect(validateFile(file)).toEqual({
        valid: true,
        error: null,
        extension: "txt",
        fileType: "text",
      });
    });

    it("should reject an empty file", () => {
      const file = createFile("", "empty.txt");

      expect(validateFile(file)).toEqual({
        valid: false,
        error: "The selected file is empty.",
        extension: "txt",
        fileType: "text",
      });
    });

    it("should reject an unsupported file format", () => {
      const file = createFile("image", "image.png");

      expect(validateFile(file)).toEqual({
        valid: false,
        error: "Unsupported file format: .png",
        extension: "png",
        fileType: "unknown",
      });
    });

    it("should reject a filename without an extension", () => {
      const file = createFile("content", "README");

      expect(validateFile(file).error).toBe(
        "Unsupported file format: .unknown"
      );
    });

    it("should reject files exceeding the default 20 MB limit", () => {
      const file = {
        name: "large.txt",
        size: 20 * 1024 * 1024 + 1,
      } as File;

      const result = validateFile(file);

      expect(result.valid).toBe(false);
      expect(result.error).toBe(
        "File size must be less than 20 MB."
      );
    });

    it("should accept a file within the custom size limit", () => {
      const file = {
        name: "document.txt",
        size: 1024 * 1024,
      } as File;

      expect(validateFile(file, 2).valid).toBe(true);
    });

    it("should reject a file exceeding the custom size limit", () => {
      const file = {
        name: "document.txt",
        size: 3 * 1024 * 1024,
      } as File;

      const result = validateFile(file, 2);

      expect(result.valid).toBe(false);
      expect(result.error).toBe(
        "File size must be less than 2 MB."
      );
    });

    it("should check for an empty file before checking its extension", () => {
      const file = createFile("", "image.png");

      expect(validateFile(file).error).toBe(
        "The selected file is empty."
      );
    });
  });

  // -----------------------------------------
  // readFileAsText
  // -----------------------------------------

  describe("readFileAsText", () => {
    it("should read a text file successfully", async () => {
      const file = createFile("Hello World", "notes.txt");

      const result = await readFileAsText(file);

      expect(result).toBe("Hello World");
    });

    it("should support a custom encoding", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFileAsText(file, "utf-8");

      expect(result).toBe("Hello");
    });

    it("should resolve an empty file as an empty string", async () => {
      const file = createFile("", "empty.txt");

      await expect(readFileAsText(file)).resolves.toBe("");
    });
  });

  // -----------------------------------------
  // readFileAsArrayBuffer
  // -----------------------------------------

  describe("readFileAsArrayBuffer", () => {
    it("should read a file as an ArrayBuffer", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFileAsArrayBuffer(file);

      expect(result).toBeInstanceOf(ArrayBuffer);

      const decoded = new TextDecoder().decode(result);

      expect(decoded).toBe("Hello");
    });

    it("should return an ArrayBuffer with the correct byte length", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFileAsArrayBuffer(file);

      expect(result.byteLength).toBe(5);
    });
  });

  // -----------------------------------------
  // readFileAsDataURL
  // -----------------------------------------

  describe("readFileAsDataURL", () => {
    it("should read a file as a Data URL", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFileAsDataURL(file);

      expect(typeof result).toBe("string");
      expect(result).toContain("data:text/plain");
      expect(result).toContain("base64,");
    });

    it("should return a Data URL containing the encoded content", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFileAsDataURL(file);

      expect(result).toContain(
        btoa("Hello")
      );
    });
  });

  // -----------------------------------------
  // readFile
  // -----------------------------------------

  describe("readFile", () => {
    it("should read a supported file successfully", async () => {
      const file = createFile(
        "Hello World",
        "notes.txt",
        "text/plain"
      );

      const result = await readFile(file);

      expect(result).toEqual({
        fileName: "notes.txt",
        fileType: "text",
        mimeType: "text/plain",
        size: file.size,
        content: "Hello World",
        extension: "txt",
      });
    });

    it("should identify a Markdown file correctly", async () => {
      const file = createFile("# Hello", "README.md", "text/markdown");

      const result = await readFile(file);

      expect(result.fileType).toBe("markdown");
      expect(result.extension).toBe("md");
      expect(result.content).toBe("# Hello");
    });

    it("should use text/plain when the file MIME type is empty", async () => {
      const file = createFile("Hello", "notes.txt", "");

      const result = await readFile(file);

      expect(result.mimeType).toBe("text/plain");
    });

    it("should support a custom encoding option", async () => {
      const file = createFile("Hello", "notes.txt");

      const result = await readFile(file, {
        encoding: "utf-8",
      });

      expect(result.content).toBe("Hello");
    });

    it("should reject a non-File input", async () => {
      await expect(
        readFile({} as File)
      ).rejects.toThrow("Please provide a valid file.");
    });

    it("should reject an empty file", async () => {
      const file = createFile("", "empty.txt");

      await expect(readFile(file)).rejects.toThrow(
        "The selected file is empty."
      );
    });

    it("should reject an unsupported file format", async () => {
      const file = createFile("image", "image.png");

      await expect(readFile(file)).rejects.toThrow(
        "Unsupported file format: .png"
      );
    });

    it("should reject a file exceeding the custom size limit", async () => {
      const file = {
        name: "large.txt",
        size: 3 * 1024 * 1024,
      } as File;

      await expect(
        readFile(file, { maxFileSizeMB: 2 })
      ).rejects.toThrow(
        "File size must be less than 2 MB."
      );
    });

    it("should reject DOCX files with the converter guidance", async () => {
      const file = createFile(
        "document",
        "document.docx"
      );

      await expect(readFile(file)).rejects.toThrow(
        "DOCX is a binary document. Use the DOCX converter to extract its content."
      );
    });
  });

  // -----------------------------------------
  // readJSONFile
  // -----------------------------------------

  describe("readJSONFile", () => {
    it("should read and parse a valid JSON file", async () => {
      const file = createFile(
        '{"name":"ReadmeKit","version":1}',
        "data.json",
        "application/json"
      );

      const result = await readJSONFile(file);

      expect(result).toEqual({
        name: "ReadmeKit",
        version: 1,
      });
    });

    it("should support JSON arrays", async () => {
      const file = createFile(
        "[1,2,3]",
        "data.json",
        "application/json"
      );

      const result = await readJSONFile<number[]>(file);

      expect(result).toEqual([1, 2, 3]);
    });

    it("should reject a non-JSON file", async () => {
      const file = createFile("Hello", "notes.txt");

      await expect(readJSONFile(file)).rejects.toThrow(
        "Please select a JSON file."
      );
    });

    it("should reject invalid JSON content", async () => {
      const file = createFile(
        "{ invalid json }",
        "data.json",
        "application/json"
      );

      await expect(readJSONFile(file)).rejects.toThrow(
        "Invalid JSON file content."
      );
    });

    it("should reject an empty JSON file", async () => {
      const file = createFile(
        "",
        "data.json",
        "application/json"
      );

      await expect(readJSONFile(file)).rejects.toThrow(
        "The selected file is empty."
      );
    });
  });

  // -----------------------------------------
  // readMarkdownFile
  // -----------------------------------------

  describe("readMarkdownFile", () => {
    it("should read a Markdown file successfully", async () => {
      const file = createFile(
        "# ReadmeKit\n\nHello World",
        "README.md",
        "text/markdown"
      );

      const result = await readMarkdownFile(file);

      expect(result).toBe("# ReadmeKit\n\nHello World");
    });

    it("should support the .markdown extension", async () => {
      const file = createFile(
        "# Documentation",
        "guide.markdown"
      );

      const result = await readMarkdownFile(file);

      expect(result).toBe("# Documentation");
    });

    it("should reject a non-Markdown file", async () => {
      const file = createFile("Hello", "notes.txt");

      await expect(readMarkdownFile(file)).rejects.toThrow(
        "Please select a Markdown file."
      );
    });
  });

  // -----------------------------------------
  // readTextFile
  // -----------------------------------------

  describe("readTextFile", () => {
    it("should read a TXT file successfully", async () => {
      const file = createFile(
        "Plain text content",
        "notes.txt"
      );

      const result = await readTextFile(file);

      expect(result).toBe("Plain text content");
    });

    it("should reject a non-TXT file", async () => {
      const file = createFile(
        "# Markdown",
        "README.md"
      );

      await expect(readTextFile(file)).rejects.toThrow(
        "Please select a TXT file."
      );
    });

    it("should reject an unsupported file format", async () => {
      const file = createFile("Image", "image.png");

      await expect(readTextFile(file)).rejects.toThrow(
        "Please select a TXT file."
      );
    });
  });
});
