
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  normalizeZipPath,
  validateZipFileName,
  generateZip,
  generateZipFromFolders,
  downloadZip,
  generateAndDownloadZip,
  blobToArrayBuffer,
  formatZipSize,
} from "@/lib/zip/zip-generator";

describe("ZIP Generator", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("normalizeZipPath", () => {
    it("should normalize Windows path separators", () => {
      expect(normalizeZipPath("folder\\subfolder\\file.md")).toBe(
        "folder/subfolder/file.md"
      );
    });

    it("should remove leading slashes", () => {
      expect(normalizeZipPath("/folder/file.md")).toBe(
        "folder/file.md"
      );
    });

    it("should collapse repeated slashes", () => {
      expect(normalizeZipPath("folder///file.md")).toBe(
        "folder/file.md"
      );
    });

    it("should remove empty path segments", () => {
      expect(normalizeZipPath("folder//subfolder//file.md")).toBe(
        "folder/subfolder/file.md"
      );
    });

    it.each([
      "../file.md",
      "folder/../file.md",
      "./file.md",
      "folder/./file.md",
      "file\0.md",
    ])("should reject invalid path: %s", (path) => {
      expect(() => normalizeZipPath(path)).toThrow(
        "Invalid ZIP file path."
      );
    });

    it("should normalize an empty path to an empty string", () => {
      expect(normalizeZipPath("")).toBe("");
    });
  });

  describe("validateZipFileName", () => {
    it("should accept a valid ZIP filename", () => {
      expect(validateZipFileName("export.zip")).toBe(true);
    });

    it("should reject an empty filename", () => {
      expect(validateZipFileName("")).toBe(false);
    });

    it("should reject whitespace-only filenames", () => {
      expect(validateZipFileName("   ")).toBe(false);
    });

    it("should reject filenames containing forward slashes", () => {
      expect(validateZipFileName("folder/export.zip")).toBe(false);
    });

    it("should reject filenames containing backslashes", () => {
      expect(validateZipFileName("folder\\export.zip")).toBe(false);
    });

    it("should reject filenames containing null characters", () => {
      expect(validateZipFileName("export\0.zip")).toBe(false);
    });
  });

  describe("generateZip", () => {
    it("should generate a ZIP archive successfully", async () => {
      const result = await generateZip([
        {
          name: "README.md",
          content: "# My Project",
        },
      ]);

      expect(result.blob).toBeInstanceOf(Blob);
      expect(result.fileName).toBe("readmekit-export.zip");
      expect(result.fileCount).toBe(1);
      expect(result.size).toBe(result.blob.size);
      expect(result.generatedAt).toBeTypeOf("number");
    });

    it("should generate a ZIP containing multiple files", async () => {
      const files = [
        { name: "README.md", content: "# Project" },
        { name: "LICENSE", content: "MIT License" },
        { name: "package.json", content: "{}" },
      ];

      const result = await generateZip(files);

      expect(result.fileCount).toBe(3);
    });

    it("should reject an empty files array", async () => {
      await expect(generateZip([])).rejects.toThrow(
        "At least one file is required."
      );
    });

    it("should reject an invalid entry name", async () => {
      await expect(
        generateZip([{ name: "   ", content: "Hello" }])
      ).rejects.toThrow("Every ZIP file must have a name.");
    });

    it("should reject invalid ZIP entry paths", async () => {
      await expect(
        generateZip([
          { name: "../README.md", content: "Hello" },
        ])
      ).rejects.toThrow("Invalid ZIP file path.");
    });

    it("should reject duplicate ZIP entries", async () => {
      await expect(
        generateZip([
          { name: "README.md", content: "First" },
          { name: "README.md", content: "Second" },
        ])
      ).rejects.toThrow("Duplicate ZIP entry: README.md");
    });

    it("should support nested folder paths", async () => {
      const result = await generateZip([
        {
          name: "README.md",
          folder: "docs",
          content: "# Documentation",
        },
      ]);

      expect(result.fileCount).toBe(1);
    });

    it("should normalize Windows separators in entry paths", async () => {
      const result = await generateZip([
        {
          name: "docs\\README.md",
          content: "# Documentation",
        },
      ]);

      expect(result.fileCount).toBe(1);
    });

    it("should append .zip to the output filename", async () => {
      const result = await generateZip(
        [{ name: "README.md", content: "Hello" }],
        { fileName: "my-export" }
      );

      expect(result.fileName).toBe("my-export.zip");
    });

    it("should preserve an existing .zip extension", async () => {
      const result = await generateZip(
        [{ name: "README.md", content: "Hello" }],
        { fileName: "my-export.zip" }
      );

      expect(result.fileName).toBe("my-export.zip");
    });

    it("should reject an invalid output filename", async () => {
      await expect(
        generateZip(
          [{ name: "README.md", content: "Hello" }],
          { fileName: "folder/export.zip" }
        )
      ).rejects.toThrow("Invalid ZIP filename.");
    });

    it("should reject compression levels below 1", async () => {
      await expect(
        generateZip(
          [{ name: "README.md", content: "Hello" }],
          { compressionLevel: 0 }
        )
      ).rejects.toThrow(
        "Compression level must be between 1 and 9."
      );
    });

    it("should reject compression levels above 9", async () => {
      await expect(
        generateZip(
          [{ name: "README.md", content: "Hello" }],
          { compressionLevel: 10 }
        )
      ).rejects.toThrow(
        "Compression level must be between 1 and 9."
      );
    });

    it("should reject non-integer compression levels", async () => {
      await expect(
        generateZip(
          [{ name: "README.md", content: "Hello" }],
          { compressionLevel: 2.5 }
        )
      ).rejects.toThrow(
        "Compression level must be between 1 and 9."
      );
    });

    it("should accept valid compression settings", async () => {
      const result = await generateZip(
        [{ name: "README.md", content: "Hello" }],
        {
          compression: "STORE",
          compressionLevel: 1,
          platform: "UNIX",
          comment: "Test archive",
        }
      );

      expect(result.blob).toBeInstanceOf(Blob);
    });

    it("should support file dates and binary content", async () => {
      const date = new Date("2025-01-01");

      const result = await generateZip([
        {
          name: "image.png",
          content: new Uint8Array([1, 2, 3]),
          date,
          binary: true,
        },
      ]);

      expect(result.fileCount).toBe(1);
    });

    it("should create a ZIP that can be loaded again", async () => {
      const result = await generateZip([
        {
          name: "README.md",
          content: "# ReadmeKit",
        },
      ]);

      const JSZip = (await import("jszip")).default;
      const loadedZip = await JSZip.loadAsync(result.blob);
      const content = await loadedZip.file("README.md")?.async("string");

      expect(content).toBe("# ReadmeKit");
    });
  });

  describe("generateZipFromFolders", () => {
    it("should generate a ZIP containing files and folders", async () => {
      const result = await generateZipFromFolders(
        [
          {
            name: "README.md",
            content: "# Project",
            folder: "docs",
          },
        ],
        [{ name: "src" }, { name: "tests" }]
      );

      expect(result.blob).toBeInstanceOf(Blob);
      expect(result.fileCount).toBe(1);
    });

    it("should generate a ZIP containing folders without files", async () => {
      const result = await generateZipFromFolders(
        [],
        [{ name: "src" }]
      );

      expect(result.fileCount).toBe(0);
    });

    it("should reject when files and folders are empty", async () => {
      await expect(
        generateZipFromFolders([], [])
      ).rejects.toThrow(
        "At least one file or folder is required."
      );
    });

    it("should reject an invalid folder path", async () => {
      await expect(
        generateZipFromFolders([], [{ name: "../src" }])
      ).rejects.toThrow("Invalid ZIP file path.");
    });

    it("should reject an empty normalized folder path", async () => {
      await expect(
        generateZipFromFolders([], [{ name: "/" }])
      ).rejects.toThrow("Invalid folder path.");
    });

    it("should reject entries without a name", async () => {
      await expect(
        generateZipFromFolders(
          [{ name: " ", content: "Hello" }],
          []
        )
      ).rejects.toThrow("Every ZIP file must have a name.");
    });

    it("should reject duplicate file paths", async () => {
      await expect(
        generateZipFromFolders(
          [
            { name: "README.md", content: "First" },
            { name: "README.md", content: "Second" },
          ],
          []
        )
      ).rejects.toThrow("Duplicate ZIP entry: README.md");
    });

    it("should support custom output options", async () => {
      const result = await generateZipFromFolders(
        [{ name: "README.md", content: "Hello" }],
        [],
        {
          fileName: "project-export",
          compression: "STORE",
          compressionLevel: 3,
          platform: "UNIX",
          createFolders: false,
          comment: "Custom archive",
        }
      );

      expect(result.fileName).toBe("project-export.zip");
    });

    it("should include folder entries in the generated archive", async () => {
      const result = await generateZipFromFolders(
        [{ name: "README.md", content: "Hello", folder: "docs" }],
        [{ name: "src" }]
      );

      const JSZip = (await import("jszip")).default;
      const loadedZip = await JSZip.loadAsync(result.blob);

      expect(loadedZip.file("docs/README.md")).not.toBeNull();
      expect(loadedZip.folder("src")).not.toBeNull();
    });
  });

  describe("downloadZip", () => {
    beforeEach(() => {
      vi.spyOn(URL, "createObjectURL").mockReturnValue(
        "blob:test-url"
      );

      vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
        () => {}
      );
    });

    it("should download a ZIP file", () => {
      const blob = new Blob(["ZIP content"]);

      downloadZip(blob, "project.zip");

      expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
      expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    });

    it("should use the default filename", () => {
      const blob = new Blob(["ZIP content"]);

      downloadZip(blob);

      expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    });

    it("should reject an invalid Blob", () => {
      expect(() =>
        downloadZip("invalid" as unknown as Blob)
      ).toThrow("A valid ZIP Blob is required.");
    });

    it("should reject an invalid filename", () => {
      expect(() =>
        downloadZip(new Blob(["data"]), "../project.zip")
      ).toThrow("Invalid ZIP filename.");
    });

    it("should append .zip to the download filename", () => {
      const blob = new Blob(["ZIP content"]);

      downloadZip(blob, "project");

      expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    });
  });

  describe("generateAndDownloadZip", () => {
    it("should generate and download a ZIP archive", async () => {
      vi.spyOn(URL, "createObjectURL").mockReturnValue(
        "blob:test-url"
      );

      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(() => {});

      const result = await generateAndDownloadZip([
        { name: "README.md", content: "# Project" },
      ]);

      expect(result.blob).toBeInstanceOf(Blob);
      expect(result.fileCount).toBe(1);
      expect(clickSpy).toHaveBeenCalled();
    });

    it("should reject when ZIP generation fails", async () => {
      await expect(
        generateAndDownloadZip([])
      ).rejects.toThrow("At least one file is required.");
    });
  });

  describe("blobToArrayBuffer", () => {
    it("should convert a Blob into an ArrayBuffer", async () => {
      const blob = new Blob(["Hello"]);

      const result = await blobToArrayBuffer(blob);

      expect(result).toBeInstanceOf(ArrayBuffer);
      expect(new TextDecoder().decode(result)).toBe("Hello");
    });

    it("should reject invalid Blob input", async () => {
      await expect(
        blobToArrayBuffer("invalid" as unknown as Blob)
      ).rejects.toThrow("A valid Blob is required.");
    });

    it("should handle an empty Blob", async () => {
      const result = await blobToArrayBuffer(new Blob([]));

      expect(result).toBeInstanceOf(ArrayBuffer);
      expect(result.byteLength).toBe(0);
    });
  });

  describe("formatZipSize", () => {
    it("should format bytes", () => {
      expect(formatZipSize(500)).toBe("500 B");
    });

    it("should format kilobytes", () => {
      expect(formatZipSize(1024)).toBe("1.00 KB");
    });

    it("should format megabytes", () => {
      expect(formatZipSize(1024 * 1024)).toBe("1.00 MB");
    });

    it("should format fractional kilobytes", () => {
      expect(formatZipSize(1536)).toBe("1.50 KB");
    });

    it("should return 0 B for zero bytes", () => {
      expect(formatZipSize(0)).toBe("0 B");
    });

    it("should return 0 B for negative values", () => {
      expect(formatZipSize(-100)).toBe("0 B");
    });

    it("should return 0 B for NaN", () => {
      expect(formatZipSize(Number.NaN)).toBe("0 B");
    });

    it("should return 0 B for Infinity", () => {
      expect(formatZipSize(Number.POSITIVE_INFINITY)).toBe("0 B");
    });
  });
});
