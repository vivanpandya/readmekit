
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
  overrides: Partial<SplitSettings> = {}
): SplitSettings => ({
  ...DEFAULT_SPLIT_SETTINGS,
  ...overrides,
});

describe("splitMarkdownContent", () => {
  describe("Input validation", () => {
    it("should throw an error for empty content", () => {
      expect(() =>
        splitMarkdownContent("", createSettings())
      ).toThrow("Please provide Markdown content to split.");
    });

    it("should throw an error for whitespace-only content", () => {
      expect(() =>
        splitMarkdownContent("   \n  ", createSettings())
      ).toThrow("Please provide Markdown content to split.");
    });

    it("should normalize Windows line endings", () => {
      const result = splitMarkdownContent(
        "# Introduction\r\nSome content\r\n# Installation\r\nInstall instructions",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );

      expect(result[0].content).not.toContain("\r");
    });
  });

  describe("Heading-based splitting", () => {
    it("should split Markdown by level-one headings", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro content\n# Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toContain("Introduction");
      expect(result[1].content).toContain("Installation");
    });

    it("should split Markdown by level-two headings", () => {
      const result = splitMarkdownContent(
        "# Project\n\n## Introduction\nIntro content\n\n## Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 2,
        })
      );

      expect(result).toHaveLength(2);
    });

    it("should preserve headings when preserveHeadings is enabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro content\n# Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
          preserveHeadings: true,
        })
      );

      expect(result[0].content).toContain("# Introduction");
      expect(result[1].content).toContain("# Installation");
    });

    it("should remove headings when preserveHeadings is disabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro content\n# Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
          preserveHeadings: false,
        })
      );

      expect(result[0].content).not.toContain("# Introduction");
      expect(result[1].content).not.toContain("# Installation");
    });

    it("should exclude split headings when includeHeadingInParts is disabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro content\n# Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
          preserveHeadings: true,
          includeHeadingInParts: false,
        })
      );

      expect(result[0].content).not.toContain("# Introduction");
      expect(result[1].content).not.toContain("# Installation");
    });

    it("should keep headings when they do not match the selected split level", () => {
      const result = splitMarkdownContent(
        "# Project\n\n## Introduction\nIntro content\n\n## Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 2,
          preserveHeadings: true,
        })
      );

      expect(result[0].content).toContain("# Project");
    });

    it("should not split on headings inside fenced code blocks", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro\n\n```md\n# This is code\n```\n\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toContain("# This is code");
    });

    it("should not split on headings inside tilde-fenced code blocks", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro\n\n~~~md\n# This is code\n~~~\n\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toContain("# This is code");
    });

    it("should throw an error when no content can be split", () => {
      expect(() =>
        splitMarkdownContent(
          "# Introduction\n",
          createSettings({
            splitMethod: "heading",
            headingLevel: 1,
          })
        )
      ).toThrow(
        "No content could be split using the selected settings."
      );
    });
  });

  describe("Size-based splitting", () => {
    it("should split content using character limits", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB\n\nCCCCC",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
        })
      );

      expect(result.length).toBeGreaterThan(1);
      expect(result[0].content).toBe("AAAAA");
    });

    it("should split content using word limits", () => {
      const result = splitMarkdownContent(
        "one two three four five six",
        createSettings({
          splitMethod: "words",
          maxWords: 2,
        })
      );

      expect(result.length).toBeGreaterThan(1);
    });

    it("should split content using line limits", () => {
      const result = splitMarkdownContent(
        "Line one\nLine two\nLine three\nLine four",
        createSettings({
          splitMethod: "lines",
          maxLines: 2,
        })
      );

      expect(result.length).toBeGreaterThan(1);
    });

    it("should preserve code blocks when preserveCodeBlocks is enabled", () => {
      const result = splitMarkdownContent(
        "Intro paragraph\n\n```js\nconst first = 1;\nconst second = 2;\n```\n\nOutro paragraph",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 10,
          preserveCodeBlocks: true,
        })
      );

      const codePart = result.find((part) =>
        part.content.includes("const first")
      );

      expect(codePart).toBeDefined();
      expect(codePart?.content).toContain("const second");
      expect(codePart?.content).toContain("```");
    });

    it("should preserve Markdown tables when preserveTables is enabled", () => {
      const result = splitMarkdownContent(
        "Intro\n\n| Name | Age |\n| --- | --- |\n| Alice | 20 |\n| Bob | 22 |\n\nOutro",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 10,
          preserveTables: true,
        })
      );

      const tablePart = result.find((part) =>
        part.content.includes("| Name | Age |")
      );

      expect(tablePart).toBeDefined();
      expect(tablePart?.content).toContain("| Alice | 20 |");
      expect(tablePart?.content).toContain("| Bob | 22 |");
    });

    it("should remove headings when preserveHeadings is disabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nThis is an introduction.",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 100,
          preserveHeadings: false,
        })
      );

      expect(result[0].content).not.toContain("# Introduction");
      expect(result[0].content).toContain("This is an introduction.");
    });

    it("should preserve headings when preserveHeadings is enabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nThis is an introduction.",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 100,
          preserveHeadings: true,
        })
      );

      expect(result[0].content).toContain("# Introduction");
    });

    it("should keep a protected code block together even when it exceeds the limit", () => {
      const result = splitMarkdownContent(
        "```js\nconst veryLongVariable = 'this is a long value';\n```\n\nOther content",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          preserveCodeBlocks: true,
        })
      );

      const codePart = result.find((part) =>
        part.content.includes("veryLongVariable")
      );

      expect(codePart?.content).toContain("this is a long value");
      expect(codePart?.content).toContain("```");
    });

    it("should keep a protected table together even when it exceeds the limit", () => {
      const result = splitMarkdownContent(
        "| Name | Age |\n| --- | --- |\n| Alice | 20 |\n| Bob | 22 |",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          preserveTables: true,
        })
      );

      expect(result).toHaveLength(1);
      expect(result[0].content).toContain("| Alice | 20 |");
      expect(result[0].content).toContain("| Bob | 22 |");
    });
  });

  describe("File names and result metadata", () => {
    it("should generate sequential file names when addPartNumbers is enabled", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: "My README",
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe("My-README-1.md");
      expect(result[1].name).toBe("My-README-2.md");
    });

    it("should use section headings in file names when numbering is disabled", () => {
      const result = splitMarkdownContent(
        "# Introduction\nIntro content\n# Installation\nInstall content",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
          outputFilePrefix: "Project",
          addPartNumbers: false,
        })
      );

      expect(result[0].name).toBe("Project-Introduction.md");
      expect(result[1].name).toBe("Project-Installation.md");
    });

    it("should sanitize invalid characters in the output prefix", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: 'My/README:<>?"',
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe("My-README-1.md");
    });

    it("should remove an existing .md extension from the prefix", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: "README.md",
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe("README-1.md");
    });

    it("should use README-part as the fallback prefix", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: "///",
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe("README-part-1.md");
    });

    it("should generate unique IDs for every part", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB\n\nCCCCC",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
        })
      );

      expect(result.map((part) => part.id)).toEqual([
        "split-part-1",
        "split-part-2",
        "split-part-3",
      ]);
    });

    it("should generate descriptions with total part count", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
        })
      );

      expect(result[0].description).toBe("Part 1 of 2");
      expect(result[1].description).toBe("Part 2 of 2");
    });

    it("should use the fallback prefix when the output prefix is empty", () => {
      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: "",
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe("README-part-1.md");
    });

    it("should limit sanitized file prefixes to 50 characters", () => {
      const longPrefix = "A".repeat(60);

      const result = splitMarkdownContent(
        "AAAAA\n\nBBBBB",
        createSettings({
          splitMethod: "characters",
          maxCharacters: 5,
          outputFilePrefix: longPrefix,
          addPartNumbers: true,
        })
      );

      expect(result[0].name).toBe(`${"A".repeat(50)}-1.md`);
    });
  });
});

describe("useMarkdownSplit", () => {
  it("should initialize with idle status", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(result.current.status).toBe("idle");
    expect(result.current.results).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("should expose splitMarkdown, split and resetSplit functions", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(typeof result.current.splitMarkdown).toBe("function");
    expect(typeof result.current.split).toBe("function");
    expect(typeof result.current.resetSplit).toBe("function");
  });

  it("should return split results using splitMarkdown", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    const output = result.current.splitMarkdown(
      "# Introduction\nIntro\n# Installation\nInstall",
      createSettings({
        splitMethod: "heading",
        headingLevel: 1,
      })
    );

    expect(output).toHaveLength(2);
  });

  it("should use default settings when none are provided", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    const output = result.current.splitMarkdown(
      "# Introduction\nSome content"
    );

    expect(Array.isArray(output)).toBe(true);
    expect(output.length).toBeGreaterThan(0);
  });

  it("should split Markdown and set completed status", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it("should store split results", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    expect(result.current.results[0].content).toContain("Introduction");
    expect(result.current.results[1].content).toContain("Installation");
  });

  it("should set error status for empty content", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "Please provide Markdown content to split."
    );
    expect(result.current.results).toEqual([]);
  });

  it("should clear previous results when splitting fails", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    expect(result.current.results.length).toBeGreaterThan(0);

    act(() => {
      result.current.split("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.results).toEqual([]);
  });

  it("should clear previous errors after a successful split", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("");
    });

    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
  });

  it("should reset the split state", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    act(() => {
      result.current.resetSplit();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.results).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("should allow splitting again after reset", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Introduction\nIntro\n# Installation\nInstall",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    act(() => {
      result.current.resetSplit();
    });

    act(() => {
      result.current.split(
        "# Features\nFeature one\n# Usage\nRun the app",
        createSettings({
          splitMethod: "heading",
          headingLevel: 1,
        })
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });
});
