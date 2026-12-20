
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DEFAULT_FORMATTER_SETTINGS,
  type FormatterSettings,
} from "@/features/readme-formatter/components/formatter-settings";

import {
  formatMarkdownContent,
  useReadmeFormatter,
} from "@/features/readme-formatter/hooks/use-readme-formatter";

const createSettings = (
  overrides: Partial<FormatterSettings> = {}
): FormatterSettings => ({
  ...DEFAULT_FORMATTER_SETTINGS,
  ...overrides,
});

describe("formatMarkdownContent", () => {
  it("should return an empty string for empty content", () => {
    expect(
      formatMarkdownContent("", createSettings())
    ).toBe("");
  });

  it("should return an empty string for whitespace-only content", () => {
    expect(
      formatMarkdownContent("   \n  ", createSettings())
    ).toBe("");
  });

  it("should normalize CRLF line endings", () => {
    const result = formatMarkdownContent(
      "First line\r\nSecond line",
      createSettings()
    );

    expect(result).toBe("First line\nSecond line");
  });

  it("should remove trailing spaces", () => {
    const result = formatMarkdownContent(
      "Hello   \nWorld\t",
      createSettings({ removeTrailingSpaces: true })
    );

    expect(result).toBe("Hello\nWorld");
  });

  it("should preserve trailing spaces when removal is disabled", () => {
    const result = formatMarkdownContent(
      "Hello   ",
      createSettings({
        removeTrailingSpaces: false,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe("Hello   ");
  });

  it("should normalize ATX headings", () => {
    const result = formatMarkdownContent(
      "##   Installation   ##",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "atx",
      })
    );

    expect(result).toBe("## Installation");
  });

  it("should convert Setext headings to ATX headings", () => {
    const result = formatMarkdownContent(
      "Installation\n-------------",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "atx",
      })
    );

    expect(result).toBe("## Installation");
  });

  it("should convert level-one Setext headings to ATX", () => {
    const result = formatMarkdownContent(
      "Project Title\n==============",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "atx",
      })
    );

    expect(result).toBe("# Project Title");
  });

  it("should convert level-one ATX headings to Setext", () => {
    const result = formatMarkdownContent(
      "# Project Title",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "setext",
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      `Project Title\n${"=".repeat("Project Title".length)}`
    );
  });

  it("should convert level-two ATX headings to Setext", () => {
    const result = formatMarkdownContent(
      "## Installation",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "setext",
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      `Installation\n${"-".repeat("Installation".length)}`
    );
  });

  it("should preserve level-three headings when Setext is selected", () => {
    const result = formatMarkdownContent(
      "### Configuration",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "setext",
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe("### Configuration");
  });

  it("should normalize unordered list markers", () => {
    const result = formatMarkdownContent(
      "- First item\n* Second item\n+ Third item",
      createSettings({
        normalizeLists: true,
        bulletStyle: "-",
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      "- First item\n- Second item\n- Third item"
    );
  });

  it("should preserve list markers when list normalization is disabled", () => {
    const result = formatMarkdownContent(
      "- First item\n* Second item",
      createSettings({
        normalizeLists: false,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe("- First item\n* Second item");
  });

  it("should normalize table rows", () => {
    const result = formatMarkdownContent(
      "| Name|Age|\n| Alice | 20 |",
      createSettings({
        normalizeTables: true,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      "| Name | Age |\n| Alice | 20 |"
    );
  });

  it("should normalize table separator rows", () => {
    const result = formatMarkdownContent(
      "| Name | Age |\n| --- | :--: |",
      createSettings({
        normalizeTables: true,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      "| Name | Age |\n| --- | :---: |"
    );
  });

  it("should preserve tables when table normalization is disabled", () => {
    const input = "| Name|Age|\n| ---|--- |";

    const result = formatMarkdownContent(
      input,
      createSettings({
        normalizeTables: false,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(input);
  });

  it("should normalize multiple blank lines", () => {
    const result = formatMarkdownContent(
      "First\n\n\n\nSecond",
      createSettings({
        normalizeBlankLines: true,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe("First\n\nSecond");
  });

  it("should preserve multiple blank lines when normalization is disabled", () => {
    const result = formatMarkdownContent(
      "First\n\n\nSecond",
      createSettings({
        normalizeBlankLines: false,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe("First\n\n\nSecond");
  });

  it("should ensure a final newline when enabled", () => {
    const result = formatMarkdownContent(
      "Hello",
      createSettings({ ensureFinalNewline: true })
    );

    expect(result).toBe("Hello\n");
  });

  it("should remove final newlines when disabled", () => {
    const result = formatMarkdownContent(
      "Hello\n\n",
      createSettings({ ensureFinalNewline: false })
    );

    expect(result).toBe("Hello");
  });

  it("should remove leading blank lines", () => {
    const result = formatMarkdownContent(
      "\n\nHello",
      createSettings({ ensureFinalNewline: false })
    );

    expect(result).toBe("Hello");
  });

  it("should preserve fenced code block contents", () => {
    const input = [
      "```markdown",
      "##   Heading   ",
      "-   Item",
      "| Name|Age|",
      "```",
    ].join("\n");

    const result = formatMarkdownContent(
      input,
      createSettings({
        removeTrailingSpaces: true,
        normalizeHeadings: true,
        normalizeLists: true,
        normalizeTables: true,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(input);
  });

  it("should preserve tilde-fenced code block contents", () => {
    const input = [
      "~~~javascript",
      "const value = 'test';   ",
      "~~~",
    ].join("\n");

    const result = formatMarkdownContent(
      input,
      createSettings({
        removeTrailingSpaces: true,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(input);
  });

  it("should format content outside code blocks", () => {
    const result = formatMarkdownContent(
      "##   Heading   \n\n```text\n##   Code   \n```\n\n- Item",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "atx",
        normalizeLists: true,
        bulletStyle: "-",
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(
      "## Heading\n\n```text\n##   Code   \n```\n\n- Item"
    );
  });

  it("should preserve content when formatting options are disabled", () => {
    const input = "##   Heading   \n\n* Item";

    const result = formatMarkdownContent(
      input,
      createSettings({
        normalizeHeadings: false,
        normalizeLists: false,
        normalizeTables: false,
        removeTrailingSpaces: false,
        normalizeBlankLines: false,
        ensureFinalNewline: false,
      })
    );

    expect(result).toBe(input);
  });
});

describe("useReadmeFormatter", () => {
  it("should initialize with idle status", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    expect(result.current.status).toBe("idle");
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("should expose formatMarkdown", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    expect(typeof result.current.formatMarkdown).toBe("function");
  });

  it("should format Markdown using formatMarkdown", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const formatted = result.current.formatMarkdown(
      "Hello",
      createSettings({ ensureFinalNewline: false })
    );

    expect(formatted).toBe("Hello");
  });

  it("should use default settings when none are provided", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const formatted = result.current.formatMarkdown("Hello");

    expect(formatted).toBe(
      formatMarkdownContent("Hello", DEFAULT_FORMATTER_SETTINGS)
    );
  });

  it("should format content and set completed status", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: false })
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.result).toEqual({
      originalContent: "Hello",
      formattedContent: "Hello",
      changed: false,
    });
  });

  it("should store original and formatted content", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "##   Installation   ",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
          ensureFinalNewline: false,
        })
      );
    });

    expect(result.current.result?.originalContent).toBe(
      "##   Installation   "
    );

    expect(result.current.result?.formattedContent).toBe(
      "## Installation"
    );

    expect(result.current.result?.changed).toBe(true);
  });

  it("should set changed to false when content remains unchanged", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: false })
      );
    });

    expect(result.current.result?.changed).toBe(false);
  });

  it("should set changed to true when formatting modifies content", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: true })
      );
    });

    expect(result.current.result?.changed).toBe(true);
  });

  it("should handle empty content with an error", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "Please provide Markdown content to format."
    );
    expect(result.current.result).toBeNull();
  });

  it("should handle whitespace-only content with an error", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("   \n  ");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "Please provide Markdown content to format."
    );
    expect(result.current.result).toBeNull();
  });

  it("should clear a previous error after a successful format", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("");
    });

    expect(result.current.status).toBe("error");

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: false })
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.result?.formattedContent).toBe("Hello");
  });

  it("should clear the previous result when formatting empty content", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: false })
      );
    });

    expect(result.current.result).not.toBeNull();

    act(() => {
      result.current.format("");
    });

    expect(result.current.result).toBeNull();
    expect(result.current.status).toBe("error");
  });

  it("should reset formatter state", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "Hello",
        createSettings({ ensureFinalNewline: false })
      );
    });

    act(() => {
      result.current.resetFormatter();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("should expose resetFormatter as a function", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    expect(typeof result.current.resetFormatter).toBe("function");
  });
});
