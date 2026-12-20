
 // @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import mammoth from "mammoth";

import { useDocxConversion } from "../../../src/features/docx-to-readme/hooks/use-docx-conversion";
import type { ConversionSettings } from "../../../src/features/docx-to-readme/components/conversion-settings";

/**
 * Mock Mammoth to isolate the conversion workflow.
 * Turndown remains real so Markdown generation is tested.
 */
vi.mock("mammoth", () => ({
  default: {
    images: {
      imgElement: vi.fn(() => vi.fn()),
    },
    convertToHtml: vi.fn(),
  },
}));

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const DEFAULT_SETTINGS: ConversionSettings = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx",
  imageHandling: "keep",
  listStyle: "preserve",
};

/**
 * Creates a mock DOCX File with an arrayBuffer implementation.
 */
function createDocxFile(
  name = "sample.docx",
  content = "mock-docx-content"
): File {
  const file = new File([content], name, {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  Object.defineProperty(file, "arrayBuffer", {
    configurable: true,
    value: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
  });

  return file;
}

/**
 * Creates a DOCX File with a custom size.
 */
function createDocxFileWithSize(size: number): File {
  const file = createDocxFile();

  Object.defineProperty(file, "size", {
    configurable: true,
    value: size,
  });

  return file;
}

/**
 * Configures the mocked Mammoth conversion response.
 */
function mockMammothSuccess(
  html: string,
  messages: Array<{ message: string }> = []
) {
  vi.mocked(mammoth.convertToHtml).mockResolvedValue({
    value: html,
    messages: messages.map((item) => ({
      type: "warning",
      message: item.message,
    })),
  } as never);
}

describe("DOCX to README Conversion Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockMammothSuccess(
      "<h1>ReadmeKit</h1><p>A privacy-first README toolkit.</p>"
    );
  });

  describe("Initial State", () => {
    it("should initialize with idle status", () => {
      const { result } = renderHook(() => useDocxConversion());

      expect(result.current.status).toBe("idle");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBeNull();
    });
  });

  describe("Successful Conversion", () => {
    it("should convert a valid DOCX file into Markdown", async () => {
      const { result } = renderHook(() => useDocxConversion());
      const file = createDocxFile();

      let conversionResult = null;

      await act(async () => {
        conversionResult = await result.current.convertDocx(
          file,
          DEFAULT_SETTINGS
        );
      });

      expect(conversionResult).not.toBeNull();
      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.result?.markdown).toContain("# ReadmeKit");
      expect(result.current.result?.markdown).toContain(
        "A privacy-first README toolkit."
      );
    });

    it("should call Mammoth with the uploaded file data", async () => {
      const { result } = renderHook(() => useDocxConversion());
      const file = createDocxFile();

      await act(async () => {
        await result.current.convertDocx(file, DEFAULT_SETTINGS);
      });

      expect(mammoth.convertToHtml).toHaveBeenCalledOnce();
      expect(mammoth.convertToHtml).toHaveBeenCalledWith(
        expect.objectContaining({
          arrayBuffer: expect.any(ArrayBuffer),
        }),
        expect.objectContaining({
          convertImage: expect.any(Function),
        })
      );
    });

    it("should preserve heading formatting", async () => {
      mockMammothSuccess("<h1>Project</h1><h2>Installation</h2>");

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.result?.markdown).toContain("# Project");
      expect(result.current.result?.markdown).toContain("## Installation");
    });

    it("should preserve bold and italic formatting when enabled", async () => {
      mockMammothSuccess(
        "<p><strong>Bold text</strong> and <em>italic text</em></p>"
      );

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.result?.markdown).toContain("**Bold text**");
      expect(result.current.result?.markdown).toContain("*italic text*");
    });

    it("should remove text formatting when preserveFormatting is disabled", async () => {
      mockMammothSuccess("<p><strong>Bold text</strong></p>");

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(createDocxFile(), {
          ...DEFAULT_SETTINGS,
          preserveFormatting: false,
        });
      });

      expect(result.current.result?.markdown).toContain("Bold text");
      expect(result.current.result?.markdown).not.toContain("**Bold text**");
    });

    it("should convert tables when table conversion is enabled", async () => {
      mockMammothSuccess(
        "<table><tr><th>Name</th><th>Role</th></tr><tr><td>Vivan</td><td>Developer</td></tr></table>"
      );

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(createDocxFile(), {
          ...DEFAULT_SETTINGS,
          convertTables: true,
        });
      });

      expect(result.current.result?.markdown).toContain("Name");
      expect(result.current.result?.markdown).toContain("Vivan");
      expect(result.current.result?.markdown).toContain("Developer");
    });

    it("should remove tables when table conversion is disabled", async () => {
      mockMammothSuccess(
        "<p>Before table</p><table><tr><td>Hidden content</td></tr></table><p>After table</p>"
      );

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(createDocxFile(), {
          ...DEFAULT_SETTINGS,
          convertTables: false,
        });
      });

      expect(result.current.result?.markdown).toContain("Before table");
      expect(result.current.result?.markdown).toContain("After table");
      expect(result.current.result?.markdown).not.toContain("Hidden content");
    });

    it("should include conversion warnings in the result", async () => {
      mockMammothSuccess("<p>Converted content</p>", [
        { message: "An unsupported element was ignored." },
      ]);

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.result?.warnings).toContain(
        "An unsupported element was ignored."
      );
    });

    it("should normalize excessive blank lines", async () => {
      mockMammothSuccess(
        "<p>First paragraph</p><p>Second paragraph</p><p>Third paragraph</p>"
      );

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.result?.markdown).not.toMatch(/\n{3,}/);
    });
  });

  describe("File Validation", () => {
    it("should reject files with an invalid extension", async () => {
      const { result } = renderHook(() => useDocxConversion());

      let conversionResult = null;

      await act(async () => {
        conversionResult = await result.current.convertDocx(
          createDocxFile("document.pdf"),
          DEFAULT_SETTINGS
        );
      });

      expect(conversionResult).toBeNull();
      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "Please select a valid .docx Word document."
      );
      expect(mammoth.convertToHtml).not.toHaveBeenCalled();
    });

    it("should reject an empty DOCX file", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile("empty.docx", ""),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "The selected document is empty."
      );
      expect(mammoth.convertToHtml).not.toHaveBeenCalled();
    });

    it("should reject files larger than 20 MB", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFileWithSize(MAX_FILE_SIZE + 1),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "File size cannot exceed 20 MB."
      );
      expect(mammoth.convertToHtml).not.toHaveBeenCalled();
    });

    it("should accept a file exactly 20 MB in size", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFileWithSize(MAX_FILE_SIZE),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
    });

    it("should accept uppercase DOCX extensions", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile("DOCUMENT.DOCX"),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("completed");
    });
  });

  describe("Conversion Errors", () => {
    it("should handle Mammoth conversion failures", async () => {
      vi.mocked(mammoth.convertToHtml).mockRejectedValue(
        new Error("DOCX parsing failed")
      );

      const { result } = renderHook(() => useDocxConversion());

      let conversionResult = null;

      await act(async () => {
        conversionResult = await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(conversionResult).toBeNull();
      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe("DOCX parsing failed");
      expect(result.current.result).toBeNull();
    });

    it("should handle unexpected non-Error exceptions", async () => {
      vi.mocked(mammoth.convertToHtml).mockRejectedValue("Unknown failure");

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "An unexpected error occurred during conversion."
      );
    });

    it("should reject documents with no readable content", async () => {
      mockMammothSuccess("");

      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "No readable content was found in this Word document."
      );
    });

    it("should clear the previous result when a new conversion fails", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.result).not.toBeNull();

      vi.mocked(mammoth.convertToHtml).mockRejectedValue(
        new Error("Second conversion failed")
      );

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile("second.docx"),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBe("Second conversion failed");
    });
  });

  describe("Reset Conversion", () => {
    it("should reset the conversion state to idle", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile(),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("completed");

      act(() => {
        result.current.resetConversion();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBeNull();
    });

    it("should clear an error when reset is called", async () => {
      const { result } = renderHook(() => useDocxConversion());

      await act(async () => {
        await result.current.convertDocx(
          createDocxFile("invalid.pdf"),
          DEFAULT_SETTINGS
        );
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.resetConversion();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
    });
  });
});
