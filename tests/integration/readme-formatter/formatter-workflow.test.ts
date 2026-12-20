
// @vitest-environment jsdom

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
  overrides: Partial<FormatterSettings> = {},
): FormatterSettings => ({
  ...DEFAULT_FORMATTER_SETTINGS,
  ...overrides,
});

describe("README Formatter Workflow", () => {
  describe("Markdown formatting logic", () => {
    it("should return an empty string for empty content", () => {
      expect(
        formatMarkdownContent("", DEFAULT_FORMATTER_SETTINGS),
      ).toBe("");

      expect(
        formatMarkdownContent("   \n  ", DEFAULT_FORMATTER_SETTINGS),
      ).toBe("");
    });

    it("should normalize ATX headings", () => {
      const input = "##   Installation   ##";
      const result = formatMarkdownContent(
        input,
        createSettings(),
      );

      expect(result).toBe("## Installation\n");
    });

    it("should convert ATX headings to Setext style", () => {
      const input = "# Introduction\n\n## Installation";

      const result = formatMarkdownContent(
        input,
        createSettings({ headingStyle: "setext" }),
      );

      expect(result).toBe(
        "Introduction\n============\n\nInstallation\n------------\n",
      );
    });

    it("should convert Setext headings to ATX style", () => {
      const input = "Introduction\n============\n\nInstallation\n------------";

      const result = formatMarkdownContent(
        input,
        createSettings({ headingStyle: "atx" }),
      );

      expect(result).toBe(
        "# Introduction\n\n## Installation\n",
      );
    });

    it("should preserve headings when heading normalization is disabled", () => {
      const input = "##   My Heading   ##";

      const result = formatMarkdownContent(
        input,
        createSettings({ normalizeHeadings: false }),
      );

      expect(result).toBe(input + "\n");
    });

    it.each(["-", "*", "+"] as const)(
      "should normalize unordered list markers to %s",
      (bulletStyle) => {
        const input = "- First item\n* Second item\n+ Third item";

        const result = formatMarkdownContent(
          input,
          createSettings({ bulletStyle }),
        );

        expect(result).toBe(
          `${bulletStyle} First item\n${bulletStyle} Second item\n${bulletStyle} Third item\n`,
        );
      },
    );

    it("should preserve list markers when list normalization is disabled", () => {
      const input = "- First item\n* Second item";

      const result = formatMarkdownContent(
        input,
        createSettings({ normalizeLists: false }),
      );

      expect(result).toBe(input + "\n");
    });

    it("should normalize Markdown table row spacing", () => {
      const input = "|Name|Role|\n|---|---|\n|Vivan|Developer|";

      const result = formatMarkdownContent(
        input,
        createSettings(),
      );

      expect(result).toBe(
        "| Name | Role |\n| --- | --- |\n| Vivan | Developer |\n",
      );
    });

    it("should preserve table content when table normalization is disabled", () => {
      const input = "|Name|Role|\n|---|---|\n|Vivan|Developer|";

      const result = formatMarkdownContent(
        input,
        createSettings({ normalizeTables: false }),
      );

      expect(result).toBe(input + "\n");
    });

    it("should preserve fenced code block contents", () => {
      const input = [
        "```javascript",
        "const   value =  10;",
        "console.log(value);",
        "```",
      ].join("\n");

      const result = formatMarkdownContent(
        input,
        createSettings(),
      );

      expect(result).toBe(input + "\n");
    });

    it("should support tilde-based code fences", () => {
      const input = [
        "~~~python",
        "print('hello')",
        "~~~",
      ].join("\n");

      const result = formatMarkdownContent(
        input,
        createSettings(),
      );

      expect(result).toBe(input + "\n");
    });

    it("should remove trailing spaces", () => {
      const input = "First line   \nSecond line\t";

      const result = formatMarkdownContent(
        input,
        createSettings({ removeTrailingSpaces: true }),
      );

      expect(result).toBe("First line\nSecond line\n");
    });

    it("should preserve trailing spaces when removal is disabled", () => {
      const input = "First line   \nSecond line";

      const result = formatMarkdownContent(
        input,
        createSettings({ removeTrailingSpaces: false }),
      );

      expect(result).toBe(input + "\n");
    });

    it("should normalize excessive blank lines", () => {
      const input = "First paragraph\n\n\n\nSecond paragraph";

      const result = formatMarkdownContent(
        input,
        createSettings({ normalizeBlankLines: true }),
      );

      expect(result).toBe(
        "First paragraph\n\nSecond paragraph\n",
      );
    });

    it("should preserve excessive blank lines when normalization is disabled", () => {
      const input = "First paragraph\n\n\nSecond paragraph";

      const result = formatMarkdownContent(
        input,
        createSettings({ normalizeBlankLines: false }),
      );

      expect(result).toBe(input + "\n");
    });

    it("should ensure a final newline by default", () => {
      const result = formatMarkdownContent(
        "Hello README",
        DEFAULT_FORMATTER_SETTINGS,
      );

      expect(result.endsWith("\n")).toBe(true);
    });

    it("should remove final newlines when final newline is disabled", () => {
      const result = formatMarkdownContent(
        "Hello README\n\n",
        createSettings({ ensureFinalNewline: false }),
      );

      expect(result).toBe("Hello README");
    });

    it("should normalize Windows line endings", () => {
      const input = "# Introduction\r\n\r\n- First item";

      const result = formatMarkdownContent(
        input,
        createSettings(),
      );

      expect(result).toBe("# Introduction\n\n- First item\n");
      expect(result).not.toContain("\r");
    });

    it("should preserve nested list indentation", () => {
      const input = "- Parent\n  * Child";

      const result = formatMarkdownContent(
        input,
        createSettings({ bulletStyle: "+" }),
      );

      expect(result).toBe("+ Parent\n  + Child\n");
    });

    it("should not modify content outside enabled formatting rules", () => {
      const input = "Plain paragraph without Markdown syntax.";

      const result = formatMarkdownContent(
        input,
        createSettings({
          normalizeHeadings: false,
          normalizeLists: false,
          normalizeTables: false,
          normalizeCodeBlocks: false,
          removeTrailingSpaces: false,
          normalizeBlankLines: false,
          ensureFinalNewline: false,
        }),
      );

      expect(result).toBe(input);
    });
  });

  describe("useReadmeFormatter hook", () => {
    it("should initialize with idle status and no result", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      expect(result.current.status).toBe("idle");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBeNull();
      expect(typeof result.current.format).toBe("function");
      expect(typeof result.current.formatMarkdown).toBe("function");
      expect(typeof result.current.resetFormatter).toBe("function");
    });

    it("should format Markdown successfully", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      const input = "#   Introduction   #";

      act(() => {
        result.current.format(input);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.result).toEqual({
        originalContent: input,
        formattedContent: "# Introduction\n",
        changed: true,
      });
    });

    it("should mark the result as unchanged when formatting makes no changes", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      const input = "Hello README\n";

      act(() => {
        result.current.format(input);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.result?.changed).toBe(false);
      expect(result.current.result?.originalContent).toBe(input);
      expect(result.current.result?.formattedContent).toBe(input);
    });

    it("should use custom formatter settings", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      const input = "- First item\n* Second item";

      act(() => {
        result.current.format(
          input,
          createSettings({ bulletStyle: "+" }),
        );
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.result?.formattedContent).toBe(
        "+ First item\n+ Second item\n",
      );
    });

    it("should set an error when formatting empty content", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("");
      });

      expect(result.current.status).toBe("error");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBe(
        "Please provide Markdown content to format.",
      );
    });

    it("should set an error when formatting whitespace-only content", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("   \n   ");
      });

      expect(result.current.status).toBe("error");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBe(
        "Please provide Markdown content to format.",
      );
    });

    it("should clear the previous error after a successful format", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("");
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.format("# Valid README");
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.result).not.toBeNull();
    });

    it("should replace the previous result when formatting new content", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("# First README");
      });

      act(() => {
        result.current.format("# Second README");
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.result?.originalContent).toBe(
        "# Second README",
      );
      expect(result.current.result?.formattedContent).toBe(
        "# Second README\n",
      );
    });

    it("should format Markdown directly without changing hook state", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      let formatted = "";

      act(() => {
        formatted = result.current.formatMarkdown(
          "#   My README   #",
        );
      });

      expect(formatted).toBe("# My README\n");
      expect(result.current.status).toBe("idle");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBeNull();
    });

    it("should reset formatter state", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("# My README");
      });

      expect(result.current.status).toBe("completed");

      act(() => {
        result.current.resetFormatter();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.result).toBeNull();
      expect(result.current.error).toBeNull();
    });

    it("should reset error state", () => {
      const { result } = renderHook(() => useReadmeFormatter());

      act(() => {
        result.current.format("");
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.resetFormatter();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
      expect(result.current.result).toBeNull();
    });
  });
});
