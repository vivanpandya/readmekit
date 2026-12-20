
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  convertToHtml: vi.fn(),
  imageElement: vi.fn(),
  turndown: vi.fn(),
  remove: vi.fn(),
  use: vi.fn(),
}));

vi.mock("mammoth", () => ({
  default: {
    images: {
      imgElement: mocks.imageElement,
    },
    convertToHtml: mocks.convertToHtml,
  },
}));

vi.mock("turndown", () => ({
  default: class MockTurndownService {
    constructor() {}

    use = mocks.use;
    remove = mocks.remove;

    turndown = mocks.turndown;
  },
}));

vi.mock("turndown-plugin-gfm", () => ({
  gfm: {},
}));

import { useDocxConversion } from "../../../../src/features/docs-to-readme/hooks/use-docx-conversion";

const defaultSettings = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx" as const,
  imageHandling: "keep" as const,
  listStyle: "preserve" as const,
};

const createDocxFile = (
  name = "sample.docx",
  size = 1024
) => {
  return new File(
    [new Uint8Array(size)],
    name,
    {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
  );
};

describe("useDocxConversion", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.imageElement.mockReturnValue(vi.fn());
    mocks.convertToHtml.mockResolvedValue({
      value: "<h1>Hello World</h1>",
      messages: [],
    });
    mocks.turndown.mockReturnValue("# Hello World");
  });

  it("initializes with idle state", () => {
    const { result } = renderHook(() => useDocxConversion());

    expect(result.current.status).toBe("idle");
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("converts a valid DOCX file successfully", async () => {
    const { result } = renderHook(() => useDocxConversion());

    let conversionResult;

    await act(async () => {
      conversionResult = await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.result?.markdown).toBe("# Hello World");
    expect(result.current.result?.images).toEqual([]);
    expect(result.current.result?.warnings).toEqual([]);
    expect(conversionResult).toEqual(result.current.result);
  });

  it("sets converting status while conversion is pending", async () => {
    let resolveConversion!: (value: {
      value: string;
      messages: [];
    }) => void;

    mocks.convertToHtml.mockReturnValue(
      new Promise((resolve) => {
        resolveConversion = resolve;
      })
    );

    const { result } = renderHook(() => useDocxConversion());

    let conversionPromise!: Promise<unknown>;

    act(() => {
      conversionPromise = result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("converting");

    await act(async () => {
      resolveConversion({
        value: "<h1>Hello</h1>",
        messages: [],
      });

      await conversionPromise;
    });

    expect(result.current.status).toBe("completed");
  });

  it("rejects a file with an invalid extension", async () => {
    const { result } = renderHook(() => useDocxConversion());

    let conversionResult;

    await act(async () => {
      conversionResult = await result.current.convertDocx(
        createDocxFile("sample.pdf"),
        defaultSettings
      );
    });

    expect(conversionResult).toBeNull();
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "Please select a valid .docx Word document."
    );
  });

  it("rejects an empty DOCX file", async () => {
    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile("empty.docx", 0),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "The selected document is empty."
    );
  });

  it("rejects files larger than 20 MB", async () => {
    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile("large.docx", 21 * 1024 * 1024),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "File size cannot exceed 20 MB."
    );
  });

  it("handles Mammoth conversion errors", async () => {
    mocks.convertToHtml.mockRejectedValue(
      new Error("DOCX parsing failed")
    );

    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("DOCX parsing failed");
    expect(result.current.result).toBeNull();
  });

  it("returns an error when the document has no readable content", async () => {
    mocks.convertToHtml.mockResolvedValue({
      value: "<div></div>",
      messages: [],
    });

    mocks.turndown.mockReturnValue("   ");

    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "No readable content was found in this Word document."
    );
  });

  it("collects Mammoth conversion warnings", async () => {
    mocks.convertToHtml.mockResolvedValue({
      value: "<h1>Hello</h1>",
      messages: [
        { message: "Unsupported element found." },
        { message: "Some formatting was ignored." },
      ],
    });

    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.result?.warnings).toEqual([
      "Unsupported element found.",
      "Some formatting was ignored.",
    ]);
  });

  it("resets conversion state", async () => {
    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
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

  it("removes formatting tags when preserveFormatting is false", async () => {
    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        {
          ...defaultSettings,
          preserveFormatting: false,
        }
      );
    });

    expect(mocks.remove).toHaveBeenCalledWith([
      "strong",
      "b",
      "em",
      "i",
      "del",
      "s",
    ]);
  });

  it("removes tables when convertTables is false", async () => {
    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        {
          ...defaultSettings,
          convertTables: false,
        }
      );
    });

    expect(mocks.remove).toHaveBeenCalledWith(["table"]);
  });

  it("normalizes excessive blank lines in Markdown", async () => {
    mocks.turndown.mockReturnValue(
      "# Heading\n\n\n\nParagraph"
    );

    const { result } = renderHook(() => useDocxConversion());

    await act(async () => {
      await result.current.convertDocx(
        createDocxFile(),
        defaultSettings
      );
    });

    expect(result.current.result?.markdown).toBe(
      "# Heading\n\nParagraph"
    );
  });
});
