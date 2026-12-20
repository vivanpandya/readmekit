
import { beforeEach, describe, expect, it, vi } from "vitest";

type MarkdownWorkerRequest = {
  id: string;
  markdown: string;
};

describe("Markdown Worker", () => {
  let workerScope: {
    onmessage: ((event: MessageEvent<MarkdownWorkerRequest>) => void) | null;
    postMessage: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    vi.resetModules();

    workerScope = {
      onmessage: null,
      postMessage: vi.fn(),
    };

    vi.stubGlobal("self", workerScope);

    await import("@/workers/markdown.worker");
  });

  it("should register an onmessage handler", () => {
    expect(workerScope.onmessage).toBeTypeOf("function");
  });

  it("should analyze Markdown content successfully", () => {
    const markdown = "# My Project\n\nThis is a sample README.";

    workerScope.onmessage!({
      data: {
        id: "request-1",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-1",
      success: true,
      result: {
        wordCount: 8,
        characterCount: markdown.length,
        lineCount: 3,
        headingCount: 1,
        linkCount: 0,
        imageCount: 0,
        codeBlockCount: 0,
        headings: [
          {
            level: 1,
            text: "My Project",
            line: 1,
          },
        ],
        links: [],
        images: [],
      },
    });
  });

  it("should extract headings of different levels", () => {
    const markdown = "# Heading 1\n## Heading 2\n### Heading 3";

    workerScope.onmessage!({
      data: {
        id: "request-2",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "request-2",
        success: true,
        result: expect.objectContaining({
          headingCount: 3,
          headings: [
            { level: 1, text: "Heading 1", line: 1 },
            { level: 2, text: "Heading 2", line: 2 },
            { level: 3, text: "Heading 3", line: 3 },
          ],
        }),
      })
    );
  });

  it("should extract Markdown links", () => {
    const markdown = "[Google](https://google.com)\n[GitHub](https://github.com)";

    workerScope.onmessage!({
      data: {
        id: "request-3",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          linkCount: 2,
          links: [
            { text: "Google", url: "https://google.com" },
            { text: "GitHub", url: "https://github.com" },
          ],
        }),
      })
    );
  });

  it("should extract Markdown images", () => {
    const markdown = "![Logo](https://example.com/logo.png)";

    workerScope.onmessage!({
      data: {
        id: "request-4",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          imageCount: 1,
          images: [
            {
              alt: "Logo",
              url: "https://example.com/logo.png",
            },
          ],
        }),
      })
    );
  });

  it("should not count image links as normal links", () => {
    const markdown = "![Logo](https://example.com/logo.png)";

    workerScope.onmessage!({
      data: {
        id: "request-5",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          imageCount: 1,
          linkCount: 0,
        }),
      })
    );
  });

  it("should count fenced code blocks", () => {
    const markdown = [
      "```javascript",
      "const value = 10;",
      "```",
      "",
      "~~~python",
      "print('Hello')",
      "~~~",
    ].join("\n");

    workerScope.onmessage!({
      data: {
        id: "request-6",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          codeBlockCount: 2,
        }),
      })
    );
  });

  it("should ignore Markdown syntax inside code blocks", () => {
    const markdown = [
      "# Actual Heading",
      "```markdown",
      "# Fake Heading",
      "[Fake Link](https://example.com)",
      "![Fake Image](https://example.com/image.png)",
      "```",
    ].join("\n");

    workerScope.onmessage!({
      data: {
        id: "request-7",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          headingCount: 1,
          linkCount: 0,
          imageCount: 0,
          codeBlockCount: 1,
          headings: [
            { level: 1, text: "Actual Heading", line: 1 },
          ],
        }),
      })
    );
  });

  it("should calculate word, character and line counts", () => {
    const markdown = "Hello world\nThis is ReadmeKit";

    workerScope.onmessage!({
      data: {
        id: "request-8",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          wordCount: 5,
          characterCount: markdown.length,
          lineCount: 2,
        }),
      })
    );
  });

  it("should handle empty Markdown content", () => {
    workerScope.onmessage!({
      data: {
        id: "request-9",
        markdown: "",
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-9",
      success: true,
      result: {
        wordCount: 0,
        characterCount: 0,
        lineCount: 0,
        headingCount: 0,
        linkCount: 0,
        imageCount: 0,
        codeBlockCount: 0,
        headings: [],
        links: [],
        images: [],
      },
    });
  });

  it("should handle Markdown containing only whitespace", () => {
    const markdown = "   \n   ";

    workerScope.onmessage!({
      data: {
        id: "request-10",
        markdown,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        result: expect.objectContaining({
          wordCount: 0,
          characterCount: markdown.length,
          lineCount: 2,
        }),
      })
    );
  });

  it("should preserve the request ID in the response", () => {
    workerScope.onmessage!({
      data: {
        id: "custom-request-id",
        markdown: "# Test",
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "custom-request-id",
        success: true,
      })
    );
  });

  it("should reject invalid Markdown content", () => {
    workerScope.onmessage!({
      data: {
        id: "request-11",
        markdown: 123 as unknown as string,
      },
    } as MessageEvent<MarkdownWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-11",
      success: false,
      error: "Invalid Markdown content.",
    });
  });
});
