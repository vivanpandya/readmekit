
 // @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DEFAULT_SPLIT_SETTINGS,
  type SplitSettings,
} from "@/features/split-readme/components/split-settings";

import {
  splitMarkdownContent,
  useMarkdownSplit,
} from "@/features/split-readme/hooks/use-markdown-split";

const createSettings = (
  overrides: Partial<SplitSettings> = {},
): SplitSettings => ({
  ...DEFAULT_SPLIT_SETTINGS,
  ...overrides,
});

const SAMPLE_MARKDOWN = [
  "# Project README",
  "",
  "Introduction to the project.",
  "",
  "## Features",
  "",
  "- Feature one",
  "- Feature two",
  "",
  "## Installation",
  "",
  "Install the project.",
  "",
  "## Usage",
  "",
  "Run the application.",
  "",
  "## License",
  "",
  "MIT License",
].join("\n");

describe("README Splitting Workflow", () => {
  describe("Heading-based splitting", () => {
    it("should split Markdown using H2 headings by default", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        DEFAULT_SPLIT_SETTINGS,
      );

      expect(results).toHaveLength(4);
      expect(results[0].content).toContain("## Features");
      expect(results[1].content).toContain("## Installation");
      expect(results[2].content).toContain("## Usage");
      expect(results[3].content).toContain("## License");
    });

    it("should keep content before the first selected heading in the first part", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({ headingLevel: 2 }),
      );

      expect(results[0].content).toContain("# Project README");
      expect(results[0].content).toContain("Introduction to the project.");
      expect(results[0].content).toContain("## Features");
    });

    it("should split using H1 headings", () => {
      const input = [
        "# Introduction",
        "Intro content",
        "# Installation",
        "Install content",
        "# Usage",
        "Usage content",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 1 }),
      );

      expect(results).toHaveLength(3);
      expect(results[0].content).toContain("# Introduction");
      expect(results[1].content).toContain("# Installation");
      expect(results[2].content).toContain("# Usage");
    });

    it("should split using H3 headings", () => {
      const input = [
        "## Features",
        "General features",
        "### Feature One",
        "Feature one details",
        "### Feature Two",
        "Feature two details",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 3 }),
      );

      expect(results).toHaveLength(2);
      expect(results[0].content).toContain("### Feature One");
      expect(results[1].content).toContain("### Feature Two");
    });

    it.each([1, 2, 3, 4, 5, 6] as const)(
      "should support heading level H%s",
      (headingLevel) => {
        const heading = `${"#".repeat(headingLevel)} Section`;

        const input = [
          "# Introduction",
          "Introduction content",
          heading,
          "Section content",
        ].join("\n");

        const results = splitMarkdownContent(
          input,
          createSettings({ headingLevel }),
        );

        expect(results).toHaveLength(2);
        expect(results[1].content).toContain(heading);
      },
    );

    it("should ignore headings inside fenced code blocks", () => {
      const input = [
        "# Introduction",
        "Intro content",
        "```markdown",
        "## Not a real heading",
        "Some code content",
        "```",
        "## Features",
        "Feature content",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 2 }),
      );

      expect(results).toHaveLength(2);
      expect(results[0].content).toContain("## Not a real heading");
      expect(results[0].content).toContain("```markdown");
      expect(results[1].content).toContain("## Features");
    });

    it("should ignore headings inside tilde-based code blocks", () => {
      const input = [
        "# Introduction",
        "Intro content",
        "~~~markdown",
        "## Not a heading",
        "~~~",
        "## Features",
        "Feature content",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 2 }),
      );

      expect(results).toHaveLength(2);
      expect(results[0].content).toContain("## Not a heading");
      expect(results[1].content).toContain("## Features");
    });

    it("should preserve headings when preserveHeadings is enabled", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({
          preserveHeadings: true,
          headingLevel: 2,
        }),
      );

      expect(results[0].content).toContain("## Features");
      expect(results[1].content).toContain("## Installation");
    });

    it("should remove headings when preserveHeadings is disabled", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({
          preserveHeadings: false,
          headingLevel: 2,
        }),
      );

      expect(results.length).toBeGreaterThan(0);

      for (const result of results) {
        expect(result.content).not.toMatch(/^#{1,6}\s+/m);
      }
    });

    it("should exclude selected split headings when includeHeadingInParts is disabled", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({
          headingLevel: 2,
          includeHeadingInParts: false,
        }),
      );

      expect(results).toHaveLength(4);
      expect(results[0].content).not.toContain("## Features");
      expect(results[0].content).toContain("- Feature one");
      expect(results[1].content).not.toContain("## Installation");
      expect(results[1].content).toContain("Install the project.");
    });

    it("should normalize Windows line endings", () => {
      const input = "# Introduction\r\nIntro\r\n## Features\r\nDetails";

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 2 }),
      );

      expect(results).toHaveLength(2);
      expect(results[0].content).not.toContain("\r");
      expect(results[1].content).not.toContain("\r");
    });
  });

  describe("Character-based splitting", () => {
    it("should split content using the character limit", () => {
      const input = "AAAAAA\nBBBBBB\nCCCCCC";

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 10,
        }),
      );

      expect(results.length).toBeGreaterThan(1);

      for (const result of results) {
        expect(result.content.length).toBeLessThanOrEqual(10);
      }
    });

    it("should keep content within the configured character limit", () => {
      const input = "12345\n\n67890\n\nABCDE";

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 12,
        }),
      );

      expect(results.length).toBeGreaterThan(1);

      for (const result of results) {
        expect(result.content.length).toBeLessThanOrEqual(12);
      }
    });

    it("should keep an individual oversized line intact", () => {
      const input = "THIS_LINE_IS_LONGER_THAN_THE_LIMIT";

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 10,
        }),
      );

      expect(results).toHaveLength(1);
      expect(results[0].content).toBe(input);
    });

    it("should preserve code blocks even when they exceed the character limit", () => {
      const codeBlock = [
        "```javascript",
        "const message = 'This is a long code block';",
        "console.log(message);",
        "```",
      ].join("\n");

      const input = `Introduction\n\n${codeBlock}\n\nConclusion`;

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 20,
          preserveCodeBlocks: true,
        }),
      );

      expect(results.some((result) => result.content === codeBlock)).toBe(true);
    });
  });

  describe("Word-based splitting", () => {
    it("should split content using the word limit", () => {
      const input = [
        "one two three four five",
        "six seven eight nine ten",
        "eleven twelve thirteen fourteen fifteen",
      ].join("\n\n");

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "words",
          maxWords: 5,
        }),
      );

      expect(results.length).toBeGreaterThan(1);
    });

    it("should count words using whitespace separation", () => {
      const input = "one two three\n\nfour five";

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "words",
          maxWords: 3,
        }),
      );

      expect(results.length).toBeGreaterThan(1);
      expect(results[0].content).toBe("one two three");
    });

    it("should preserve an individual line that exceeds the word limit", () => {
      const input = "one two three four five six seven";

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "words",
          maxWords: 3,
        }),
      );

      expect(results).toHaveLength(1);
      expect(results[0].content).toBe(input);
    });

    it("should preserve code blocks when splitting by words", () => {
      const codeBlock = [
        "```python",
        "print('one two three four five six')",
        "```",
      ].join("\n");

      const input = `Introduction\n\n${codeBlock}\n\nConclusion`;

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "words",
          maxWords: 3,
          preserveCodeBlocks: true,
        }),
      );

      expect(results.some((result) => result.content === codeBlock)).toBe(true);
    });
  });

  describe("Line-based splitting", () => {
    it("should split content using the line limit", () => {
      const input = [
        "Line one",
        "Line two",
        "Line three",
        "",
        "Line four",
        "Line five",
        "Line six",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "lines",
          maxLines: 3,
        }),
      );

      expect(results.length).toBeGreaterThan(1);
    });

    it("should keep each normal chunk within the configured line limit", () => {
      const input = [
        "Line one",
        "Line two",
        "",
        "Line three",
        "Line four",
        "",
        "Line five",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "lines",
          maxLines: 3,
        }),
      );

      for (const result of results) {
        expect(result.content.split("\n").length).toBeLessThanOrEqual(3);
      }
    });

    it("should preserve code blocks when splitting by lines", () => {
      const codeBlock = [
        "```javascript",
        "const a = 1;",
        "const b = 2;",
        "console.log(a + b);",
        "```",
      ].join("\n");

      const input = `Intro\n\n${codeBlock}\n\nConclusion`;

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "lines",
          maxLines: 2,
          preserveCodeBlocks: true,
        }),
      );

      expect(results.some((result) => result.content === codeBlock)).toBe(true);
    });
  });

  describe("Markdown content preservation", () => {
    it("should preserve tables as a single block when enabled", () => {
      const table = [
        "| Name | Role |",
        "| --- | --- |",
        "| Vivan | Developer |",
        "| Alex | Designer |",
      ].join("\n");

      const input = `Introduction\n\n${table}\n\nConclusion`;

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 20,
          preserveTables: true,
        }),
      );

      expect(results.some((result) => result.content === table)).toBe(true);
    });

    it("should split table content when table preservation is disabled", () => {
      const table = [
        "| Name | Role |",
        "| --- | --- |",
        "| Vivan | Developer |",
        "| Alex | Designer |",
      ].join("\n");

      const input = `Introduction\n\n${table}\n\nConclusion`;

      const results = splitMarkdownContent(
        input,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 25,
          preserveTables: false,
        }),
      );

      expect(results.length).toBeGreaterThan(1);
    });

    it("should not return empty result parts", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        DEFAULT_SPLIT_SETTINGS,
      );

      for (const result of results) {
        expect(result.content.trim()).not.toBe("");
      }
    });

    it("should preserve the original text content across generated parts", () => {
      const input = [
        "# README",
        "",
        "Introduction paragraph.",
        "",
        "## Features",
        "",
        "Feature A",
        "",
        "## Installation",
        "",
        "Installation instructions.",
      ].join("\n");

      const results = splitMarkdownContent(
        input,
        createSettings({ headingLevel: 2 }),
      );

      const combined = results.map((result) => result.content).join("\n\n");

      expect(combined).toContain("Introduction paragraph.");
      expect(combined).toContain("Feature A");
      expect(combined).toContain("Installation instructions.");
    });
  });

  describe("Generated filenames and metadata", () => {
    it("should generate sequential filenames by default", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        DEFAULT_SPLIT_SETTINGS,
      );

      expect(results[0].name).toBe("README-part-1.md");
      expect(results[1].name).toBe("README-part-2.md");
      expect(results[2].name).toBe("README-part-3.md");
    });

    it("should generate filenames using a custom prefix", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({ outputFilePrefix: "My Project" }),
      );

      expect(results[0].name).toBe("My-Project-1.md");
    });

    it("should sanitize invalid characters in the filename prefix", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({ outputFilePrefix: 'My/Project: "README"' }),
      );

      expect(results[0].name).not.toMatch(/[<>:"/\\|?*]/);
      expect(results[0].name).toContain("My-Project");
    });

    it("should remove an existing .md extension from the prefix", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({ outputFilePrefix: "PROJECT.md" }),
      );

      expect(results[0].name).toBe("PROJECT-1.md");
    });

    it("should use section titles when part numbering is disabled", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({
          addPartNumbers: false,
          outputFilePrefix: "README",
        }),
      );

      expect(results[0].name).toBe("README-Features.md");
      expect(results[1].name).toBe("README-Installation.md");
    });

    it("should generate a fallback filename when the prefix is empty", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        createSettings({ outputFilePrefix: "" }),
      );

      expect(results[0].name).toBe("README-part-1.md");
    });

    it("should generate unique IDs for every result", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        DEFAULT_SPLIT_SETTINGS,
      );

      const ids = results.map((result) => result.id);

      expect(new Set(ids).size).toBe(results.length);
    });

    it("should include part descriptions", () => {
      const results = splitMarkdownContent(
        SAMPLE_MARKDOWN,
        DEFAULT_SPLIT_SETTINGS,
      );

      expect(results[0].description).toBe("Part 1 of 4");
      expect(results[1].description).toBe("Part 2 of 4");
    });
  });

  describe("Validation and error handling", () => {
    it("should throw an error for empty content", () => {
      expect(() =>
        splitMarkdownContent("", DEFAULT_SPLIT_SETTINGS),
      ).toThrow("Please provide Markdown content to split.");
    });

    it("should throw an error for whitespace-only content", () => {
      expect(() =>
        splitMarkdownContent("   \n   ", DEFAULT_SPLIT_SETTINGS),
      ).toThrow("Please provide Markdown content to split.");
    });

    it("should throw an error when no content can be split", () => {
      const input = "## Features\n## Installation";

      expect(() =>
        splitMarkdownContent(
          input,
          createSettings({ headingLevel: 2 }),
        ),
      ).toThrow("No content could be split using the selected settings.");
    });
  });

  describe("useMarkdownSplit hook", () => {
    it("should initialize with idle status and empty results", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      expect(result.current.status).toBe("idle");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBeNull();
      expect(typeof result.current.split).toBe("function");
      expect(typeof result.current.splitMarkdown).toBe("function");
      expect(typeof result.current.resetSplit).toBe("function");
    });

    it("should split Markdown successfully", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split(SAMPLE_MARKDOWN);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.results).toHaveLength(4);
    });

    it("should use custom settings when splitting", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split(
          SAMPLE_MARKDOWN,
          createSettings({
            headingLevel: 1,
          }),
        );
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.results).toHaveLength(1);
    });

    it("should set an error when splitting empty content", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split("");
      });

      expect(result.current.status).toBe("error");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBe(
        "Please provide Markdown content to split.",
      );
    });

    it("should set an error when no parts can be generated", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split(
          "## Features\n## Installation",
          createSettings({ headingLevel: 2 }),
        );
      });

      expect(result.current.status).toBe("error");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBe(
        "No content could be split using the selected settings.",
      );
    });

    it("should clear the previous error after a successful split", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split("");
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.split(SAMPLE_MARKDOWN);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.results).toHaveLength(4);
    });

    it("should replace previous results when splitting new content", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split(SAMPLE_MARKDOWN);
      });

      act(() => {
        result.current.split("# New README\n\nNew content");
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.results).toHaveLength(1);
      expect(result.current.results[0].content).toContain("# New README");
    });

    it("should split Markdown directly without changing hook state", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      let parts: ReturnType<typeof splitMarkdownContent> = [];

      act(() => {
        parts = result.current.splitMarkdown(SAMPLE_MARKDOWN);
      });

      expect(parts).toHaveLength(4);
      expect(result.current.status).toBe("idle");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBeNull();
    });

    it("should reset split state", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split(SAMPLE_MARKDOWN);
      });

      expect(result.current.status).toBe("completed");

      act(() => {
        result.current.resetSplit();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBeNull();
    });

    it("should clear error state when reset is called", () => {
      const { result } = renderHook(() => useMarkdownSplit());

      act(() => {
        result.current.split("");
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.resetSplit();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.results).toEqual([]);
      expect(result.current.error).toBeNull();
    });
  });
});
