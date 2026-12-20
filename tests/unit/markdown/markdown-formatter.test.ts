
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
  describe("Input validation", () => {
    it("should return an empty string for empty input", () => {
      expect(
        formatMarkdownContent("", createSettings())
      ).toBe("");
    });

    it("should return an empty string for whitespace-only input", () => {
      expect(
        formatMarkdownContent("   \n  ", createSettings())
      ).toBe("");
    });

    it("should return an empty string for newline-only input", () => {
      expect(
        formatMarkdownContent("\n\n\n", createSettings())
      ).toBe("");
    });

    it("should normalize Windows line endings", () => {
      const result = formatMarkdownContent(
        "# Introduction\r\nSome content\r\n# Installation",
        createSettings()
      );

      expect(result).not.toContain("\r");
    });
  });

  describe("Heading normalization", () => {
    it("should normalize ATX headings", () => {
      const result = formatMarkdownContent(
        "#   Introduction   ###",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );

      expect(result).toBe("# Introduction");
    });

    it("should preserve heading levels", () => {
      const result = formatMarkdownContent(
        "### Features\n#### Details\n###### Notes",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );

      expect(result).toContain("### Features");
      expect(result).toContain("#### Details");
      expect(result).toContain("###### Notes");
    });

    it("should convert level-one ATX headings to Setext style", () => {
      const result = formatMarkdownContent(
        "# Introduction",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "setext",
        })
      );

      expect(result).toBe(
        "Introduction\n============"
      );
    });

    it("should convert level-two ATX headings to Setext style", () => {
      const result = formatMarkdownContent(
        "## Installation",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "setext",
        })
      );

      expect(result).toBe(
        "Installation\n------------"
      );
    });

    it("should keep level-three headings in ATX style when Setext is selected", () => {
      const result = formatMarkdownContent(
        "### Features",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "setext",
        })
      );

      expect(result).toBe("### Features");
    });

    it("should convert Setext level-one headings to ATX style", () => {
      const result = formatMarkdownContent(
        "Introduction\n============",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );

      expect(result).toBe("# Introduction");
    });

    it("should convert Setext level-two headings to ATX style", () => {
      const result = formatMarkdownContent(
        "Installation\n------------",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );

      expect(result).toBe("## Installation");
    });

    it("should not normalize headings when normalizeHeadings is disabled", () => {
      const input = "#   Introduction   ###";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: false,
        })
      );

      expect(result).toBe(input);
    });

    it("should preserve ordinary text lines", () => {
      const result = formatMarkdownContent(
        "This is normal text.\nAnother paragraph.",
        createSettings({
          normalizeHeadings: true,
        })
      );

      expect(result).toBe(
        "This is normal text.\nAnother paragraph."
      );
    });
  });

  describe("Unordered list normalization", () => {
    it("should normalize unordered list markers to hyphens", () => {
      const result = formatMarkdownContent(
        "* First item\n+ Second item\n- Third item",
        createSettings({
          normalizeLists: true,
          bulletStyle: "-",
        })
      );

      expect(result).toBe(
        "- First item\n- Second item\n- Third item"
      );
    });

    it("should normalize unordered list markers to asterisks", () => {
      const result = formatMarkdownContent(
        "- First item\n+ Second item",
        createSettings({
          normalizeLists: true,
          bulletStyle: "*",
        })
      );

      expect(result).toBe(
        "* First item\n* Second item"
      );
    });

    it("should normalize unordered list markers to plus signs", () => {
      const result = formatMarkdownContent(
        "- First item\n* Second item",
        createSettings({
          normalizeLists: true,
          bulletStyle: "+",
        })
      );

      expect(result).toBe(
        "+ First item\n+ Second item"
      );
    });

    it("should preserve indentation in nested lists", () => {
      const result = formatMarkdownContent(
        "- Parent\n  * Child",
        createSettings({
          normalizeLists: true,
          bulletStyle: "-",
        })
      );

      expect(result).toBe(
        "- Parent\n  - Child"
      );
    });

    it("should not normalize list markers when disabled", () => {
      const input = "* First item\n+ Second item";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeLists: false,
        })
      );

      expect(result).toBe(input);
    });

    it("should not modify ordered lists", () => {
      const input = "1. First item\n2. Second item";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeLists: true,
        })
      );

      expect(result).toBe(input);
    });
  });

  describe("Table normalization", () => {
    it("should normalize Markdown table rows", () => {
      const result = formatMarkdownContent(
        "|Name|Age|\n|Alice|20|",
        createSettings({
          normalizeTables: true,
        })
      );

      expect(result).toBe(
        "| Name | Age |\n| Alice | 20 |"
      );
    });

    it("should trim whitespace around table cells", () => {
      const result = formatMarkdownContent(
        "|  Name  |  Age  |\n| Alice  |  20 |",
        createSettings({
          normalizeTables: true,
        })
      );

      expect(result).toContain("| Name | Age |");
      expect(result).toContain("| Alice | 20 |");
    });

    it("should normalize table separator rows", () => {
      const result = formatMarkdownContent(
        "| Name | Age |\n| --- | --- |\n| Alice | 20 |",
        createSettings({
          normalizeTables: true,
        })
      );

      expect(result).toContain("| --- | --- |");
    });

    it("should preserve left and right alignment markers", () => {
      const result = formatMarkdownContent(
        "| Name | Age | Price |\n| :--- | ---: | :---: |\n| Alice | 20 | 100 |",
        createSettings({
          normalizeTables: true,
        })
      );

      expect(result).toContain("| :--- | ---: | :---: |");
    });

    it("should not normalize table rows when disabled", () => {
      const input = "|Name|Age|\n|Alice|20|";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeTables: false,
        })
      );

      expect(result).toBe(input);
    });
  });

  describe("Trailing spaces", () => {
    it("should remove trailing spaces from lines", () => {
      const result = formatMarkdownContent(
        "First line   \nSecond line\t\t",
        createSettings({
          removeTrailingSpaces: true,
        })
      );

      expect(result).toBe(
        "First line\nSecond line"
      );
    });

    it("should preserve trailing spaces when removal is disabled", () => {
      const result = formatMarkdownContent(
        "First line   ",
        createSettings({
          removeTrailingSpaces: false,
        })
      );

      expect(result).toBe("First line   ");
    });

    it("should remove trailing spaces from code block contents", () => {
      const result = formatMarkdownContent(
        "```js\nconst value = 1;   \n```",
        createSettings({
          removeTrailingSpaces: true,
        })
      );

      expect(result).toBe(
        "```js\nconst value = 1;\n```"
      );
    });
  });

  describe("Blank line normalization", () => {
    it("should reduce three or more consecutive newlines to two", () => {
      const result = formatMarkdownContent(
        "First paragraph\n\n\n\nSecond paragraph",
        createSettings({
          normalizeBlankLines: true,
        })
      );

      expect(result).toBe(
        "First paragraph\n\nSecond paragraph"
      );
    });

    it("should preserve two consecutive newlines", () => {
      const result = formatMarkdownContent(
        "First paragraph\n\nSecond paragraph",
        createSettings({
          normalizeBlankLines: true,
        })
      );

      expect(result).toBe(
        "First paragraph\n\nSecond paragraph"
      );
    });

    it("should preserve multiple blank lines when normalization is disabled", () => {
      const input = "First paragraph\n\n\nSecond paragraph";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeBlankLines: false,
        })
      );

      expect(result).toBe(input);
    });

    it("should remove leading newlines", () => {
      const result = formatMarkdownContent(
        "\n\n\n# Introduction",
        createSettings({
          normalizeBlankLines: true,
        })
      );

      expect(result.startsWith("# Introduction")).toBe(true);
    });
  });

  describe("Code block preservation", () => {
    it("should preserve code block contents", () => {
      const input =
        "```js\n  const value = 1;   \n* item\n# Heading\n```";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: true,
          normalizeLists: true,
          removeTrailingSpaces: false,
        })
      );

      expect(result).toBe(input);
    });

    it("should preserve headings inside fenced code blocks", () => {
      const result = formatMarkdownContent(
        "```md\n# Code heading\n```",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "setext",
        })
      );

      expect(result).toContain("# Code heading");
      expect(result).not.toContain("Code heading\n=============");
    });

    it("should preserve tilde-fenced code blocks", () => {
      const input =
        "~~~js\n* item\n# Heading\n~~~";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: true,
          normalizeLists: true,
        })
      );

      expect(result).toBe(input);
    });

    it("should support code fences containing more than three backticks", () => {
      const input =
        "````js\n# Heading\n````";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: true,
        })
      );

      expect(result).toBe(input);
    });

    it("should preserve an unclosed code block", () => {
      const input =
        "```js\n# Heading\n* item";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: true,
          normalizeLists: true,
        })
      );

      expect(result).toBe(input);
    });

    it("should format content outside code blocks", () => {
      const result = formatMarkdownContent(
        "#   Introduction   ###\n\n```js\n# Code heading\n```\n\n* First item",
        createSettings({
          normalizeHeadings: true,
          normalizeLists: true,
          headingStyle: "atx",
          bulletStyle: "-",
        })
      );

      expect(result).toContain("# Introduction");
      expect(result).toContain("# Code heading");
      expect(result).toContain("- First item");
    });
  });

  describe("Final newline handling", () => {
    it("should ensure a final newline when enabled", () => {
      const result = formatMarkdownContent(
        "# Introduction",
        createSettings({
          ensureFinalNewline: true,
        })
      );

      expect(result.endsWith("\n")).toBe(true);
    });

    it("should remove final newlines when disabled", () => {
      const result = formatMarkdownContent(
        "# Introduction\n\n",
        createSettings({
          ensureFinalNewline: false,
        })
      );

      expect(result.endsWith("\n")).toBe(false);
    });

    it("should not add multiple final newlines", () => {
      const result = formatMarkdownContent(
        "# Introduction\n\n\n",
        createSettings({
          ensureFinalNewline: true,
        })
      );

      expect(result.endsWith("\n")).toBe(true);
      expect(result.endsWith("\n\n")).toBe(false);
    });
  });

  describe("Combined formatting", () => {
    it("should apply multiple formatting rules together", () => {
      const input =
        "#   Introduction   ###\n\n\n* First item   \n+ Second item";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
          normalizeLists: true,
          bulletStyle: "-",
          removeTrailingSpaces: true,
          normalizeBlankLines: true,
          ensureFinalNewline: false,
        })
      );

      expect(result).toBe(
        "# Introduction\n\n- First item\n- Second item"
      );
    });

    it("should leave ordinary Markdown unchanged when normalization options are disabled", () => {
      const input =
        "# Introduction\n\nParagraph text.\n\n- First item";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: false,
          normalizeLists: false,
          normalizeTables: false,
          normalizeBlankLines: false,
          removeTrailingSpaces: false,
          ensureFinalNewline: false,
        })
      );

      expect(result).toBe(input);
    });
  });
});

describe("useReadmeFormatter", () => {
  it("should initialize with idle status", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    expect(result.current.status).toBe("idle");
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("should expose formatter functions", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    expect(typeof result.current.formatMarkdown).toBe("function");
    expect(typeof result.current.format).toBe("function");
    expect(typeof result.current.resetFormatter).toBe("function");
  });

  it("should format Markdown using formatMarkdown", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const output = result.current.formatMarkdown(
      "#   Introduction   ###",
      createSettings({
        normalizeHeadings: true,
        headingStyle: "atx",
      })
    );

    expect(output).toBe("# Introduction");
  });

  it("should use default settings when none are provided", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const output = result.current.formatMarkdown(
      "# Introduction"
    );

    expect(typeof output).toBe("string");
    expect(output.length).toBeGreaterThan(0);
  });

  it("should format Markdown and set completed status", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("# Introduction");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.result).not.toBeNull();
  });

  it("should store the original content", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const input = "#   Introduction   ###";

    act(() => {
      result.current.format(
        input,
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );
    });

    expect(result.current.result?.originalContent).toBe(input);
  });

  it("should store the formatted content", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "#   Introduction   ###",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );
    });

    expect(result.current.result?.formattedContent).toBe(
      "# Introduction"
    );
  });

  it("should set changed to true when content is modified", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format(
        "#   Introduction   ###",
        createSettings({
          normalizeHeadings: true,
          headingStyle: "atx",
        })
      );
    });

    expect(result.current.result?.changed).toBe(true);
  });

  it("should set changed to false when content remains unchanged", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    const input = "# Introduction";

    act(() => {
      result.current.format(
        input,
        createSettings({
          normalizeHeadings: false,
          normalizeLists: false,
          normalizeTables: false,
          normalizeBlankLines: false,
          removeTrailingSpaces: false,
          ensureFinalNewline: false,
        })
      );
    });

    expect(result.current.result?.changed).toBe(false);
  });

  it("should set error status for empty content", () => {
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

  it("should set error status for whitespace-only content", () => {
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

  it("should clear previous errors after successful formatting", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("");
    });

    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.format("# Introduction");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.result).not.toBeNull();
  });

  it("should clear previous results when formatting fails", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("# Introduction");
    });

    expect(result.current.result).not.toBeNull();

    act(() => {
      result.current.format("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.result).toBeNull();
  });

  it("should reset formatter state", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("# Introduction");
    });

    act(() => {
      result.current.resetFormatter();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("should allow formatting again after reset", () => {
    const { result } = renderHook(() => useReadmeFormatter());

    act(() => {
      result.current.format("# Introduction");
    });

    act(() => {
      result.current.resetFormatter();
    });

    act(() => {
      result.current.format("# Installation");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.result?.originalContent).toBe(
      "# Installation"
    );
    expect(result.current.error).toBeNull();
  });
});
