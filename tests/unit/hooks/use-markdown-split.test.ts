
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import {
  useMarkdownSplit,
  splitMarkdownContent,
} from "@/features/split-readme/hooks/use-markdown-split";

import {
  DEFAULT_SPLIT_SETTINGS,
  type SplitSettings,
} from "@/features/split-readme/components/split-settings";

const createSettings = (
  overrides: Partial<SplitSettings> = {}
): SplitSettings => ({
  ...DEFAULT_SPLIT_SETTINGS,
  ...overrides,
});

describe("splitMarkdownContent", () => {
  // -----------------------------------------
  // Heading-based splitting
  // -----------------------------------------

  describe("Heading-based splitting", () => {
    it("should split Markdown using heading levels", () => {
      const markdown = `# Project

Introduction.

## Features

Feature one.

## Installation

Install instructions.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "heading",
          headingLevel: 2,
        })
      );

      expect(result).toHaveLength(3);
      expect(result[0].content).toContain("Introduction");
      expect(result[1].content).toContain("Features");
      expect(result[2].content).toContain("Installation");
    });

    it("should split using the configured heading level", () => {
      const markdown = `# Project

## Features

### Frontend

React.

### Backend

Node.js.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "heading",
          headingLevel: 3,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toContain("Frontend");
      expect(result[1].content).toContain("Backend");
    });

    it("should preserve headings by default", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[1].content).toContain("## Features");
      expect(result[2].content).toContain("## Installation");
    });

    it("should remove headings when preserveHeadings is false", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          preserveHeadings: false,
        })
      );

      expect(result.every(
        (part) => !/^#{1,6}\s+/m.test(part.content)
      )).toBe(true);
    });

    it("should exclude split-level headings when includeHeadingInParts is false", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          includeHeadingInParts: false,
        })
      );

      expect(result[1].content).not.toContain("## Features");
      expect(result[2].content).not.toContain("## Installation");
    });

    it("should not split headings inside fenced code blocks", () => {
      const markdown = [
        "# Project",
        "",
        "## Code",
        "",
        "```md",
        "## This is code",
        "Some example",
        "```",
        "",
        "## Installation",
        "",
        "Install here.",
      ].join("\n");

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result).toHaveLength(3);
      expect(result[1].content).toContain("## This is code");
      expect(result[2].content).toContain("Installation");
    });

    it("should support tilde code fences", () => {
      const markdown = [
        "# Project",
        "",
        "## Example",
        "",
        "~~~md",
        "## Not a real heading",
        "~~~",
        "",
        "## Next",
        "",
        "Content.",
      ].join("\n");

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result).toHaveLength(3);
      expect(result[1].content).toContain("## Not a real heading");
    });

    it("should keep content before the first target heading", () => {
      const markdown = `Introduction.

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[0].content).toContain("Introduction");
      expect(result[1].content).toContain("Features");
    });
  });

  // -----------------------------------------
  // Character-based splitting
  // -----------------------------------------

  describe("Character-based splitting", () => {
    it("should split content using character limits", () => {
      const markdown = "12345\n67890\nABCDE";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 6,
        })
      );

      expect(result.length).toBeGreaterThan(1);
      expect(result[0].content).toBe("12345");
    });

    it("should respect the configured character limit between lines", () => {
      const markdown = "1234\n5678";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "characters",
          maxCharacters: 4,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toBe("1234");
      expect(result[1].content).toBe("5678");
    });
  });

  // -----------------------------------------
  // Word-based splitting
  // -----------------------------------------

  describe("Word-based splitting", () => {
    it("should split content using word limits", () => {
      const markdown = "one two\nthree four\nfive six";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "words",
          maxWords: 2,
        })
      );

      expect(result).toHaveLength(3);
      expect(result[0].content).toBe("one two");
      expect(result[1].content).toBe("three four");
      expect(result[2].content).toBe("five six");
    });

    it("should count multiple spaces correctly", () => {
      const markdown = "one   two\nthree   four";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "words",
          maxWords: 2,
        })
      );

      expect(result).toHaveLength(2);
    });
  });

  // -----------------------------------------
  // Line-based splitting
  // -----------------------------------------

  describe("Line-based splitting", () => {
    it("should split content using line limits", () => {
      const markdown = "Line one\nLine two\nLine three\nLine four";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "lines",
          maxLines: 2,
        })
      );

      expect(result).toHaveLength(2);
      expect(result[0].content).toBe("Line one\nLine two");
      expect(result[1].content).toBe("Line three\nLine four");
    });

    it("should keep content within the configured line limit", () => {
      const markdown = "A\nB\nC";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "lines",
          maxLines: 1,
        })
      );

      expect(result).toHaveLength(3);
    });
  });

  // -----------------------------------------
  // Code block preservation
  // -----------------------------------------

  describe("Code block preservation", () => {
    it("should preserve fenced code blocks as a single block", () => {
      const markdown = [
        "Introduction",
        "",
        "```javascript",
        "const first = 1;",
        "const second = 2;",
        "const third = 3;",
        "```",
        "",
        "Conclusion",
      ].join("\n");

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "lines",
          maxLines: 2,
          preserveCodeBlocks: true,
        })
      );

      const codePart = result.find(
        (part) => part.content.includes("```javascript")
      );

      expect(codePart).toBeDefined();
      expect(codePart!.content).toContain("const first = 1;");
      expect(codePart!.content).toContain("const third = 3;");
      expect(codePart!.content).toContain("```");
    });
  });

  // -----------------------------------------
  // Table preservation
  // -----------------------------------------

  describe("Table preservation", () => {
    it("should preserve Markdown tables as a single block", () => {
      const markdown = [
        "Introduction",
        "",
        "| Name | Role |",
        "| --- | --- |",
        "| Alice | Developer |",
        "| Bob | Designer |",
        "",
        "Conclusion",
      ].join("\n");

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          splitMethod: "lines",
          maxLines: 2,
          preserveTables: true,
        })
      );

      const tablePart = result.find(
        (part) => part.content.includes("| Name | Role |")
      );

      expect(tablePart).toBeDefined();
      expect(tablePart!.content).toContain("| Alice | Developer |");
      expect(tablePart!.content).toContain("| Bob | Designer |");
    });
  });

  // -----------------------------------------
  // Filename generation
  // -----------------------------------------

  describe("Filename generation", () => {
    it("should generate numbered filenames by default", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[0].name).toBe("README-part-1.md");
      expect(result[1].name).toBe("README-part-2.md");
      expect(result[2].name).toBe("README-part-3.md");
    });

    it("should use a custom output filename prefix", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          outputFilePrefix: "My Project",
        })
      );

      expect(result[0].name).toBe("My-Project-1.md");
    });

    it("should sanitize invalid characters in filename prefixes", () => {
      const markdown = "# Project\n\nSome content.";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          outputFilePrefix: "My/Project?",
        })
      );

      expect(result[0].name).toBe("My-Project--1.md");
    });

    it("should use section titles when part numbers are disabled", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          addPartNumbers: false,
        })
      );

      expect(result[1].name).toBe("README-part-Features.md");
      expect(result[2].name).toBe("README-part-Installation.md");
    });

    it("should fall back to the default prefix when the custom prefix is empty", () => {
      const markdown = "# Project\n\nSome content.";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          outputFilePrefix: "",
        })
      );

      expect(result[0].name).toBe("README-part-1.md");
    });

    it("should remove an existing .md extension from the prefix", () => {
      const markdown = "# Project\n\nSome content.";

      const result = splitMarkdownContent(
        markdown,
        createSettings({
          outputFilePrefix: "My-README.md",
        })
      );

      expect(result[0].name).toBe("My-README-1.md");
    });
  });

  // -----------------------------------------
  // Result structure
  // -----------------------------------------

  describe("Result structure", () => {
    it("should generate unique IDs for every part", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result.map((part) => part.id)).toEqual([
        "split-part-1",
        "split-part-2",
        "split-part-3",
      ]);
    });

    it("should generate correct descriptions", () => {
      const markdown = `# Project

## Features

Feature one.

## Installation

Install here.`;

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[0].description).toBe("Part 1 of 3");
      expect(result[1].description).toBe("Part 2 of 3");
      expect(result[2].description).toBe("Part 3 of 3");
    });

    it("should return content for every generated part", () => {
      const markdown = "# Project\n\nSome content.";

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("description");
      expect(result[0]).toHaveProperty("content");
    });
  });

  // -----------------------------------------
  // Input normalization and errors
  // -----------------------------------------

  describe("Input validation and errors", () => {
    it("should normalize Windows line endings", () => {
      const markdown = "# Project\r\n\r\nSome content.";

      const result = splitMarkdownContent(
        markdown,
        createSettings()
      );

      expect(result[0].content).not.toContain("\r");
    });

    it("should reject empty Markdown content", () => {
      expect(() =>
        splitMarkdownContent("", createSettings())
      ).toThrow("Please provide Markdown content to split.");
    });

    it("should reject whitespace-only Markdown content", () => {
      expect(() =>
        splitMarkdownContent("   \n  ", createSettings())
      ).toThrow("Please provide Markdown content to split.");
    });
  });
});

// =============================================
// useMarkdownSplit Hook
// =============================================

describe("useMarkdownSplit", () => {
  it("should initialize with idle status", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(result.current.status).toBe("idle");
  });

  it("should initialize with empty results", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(result.current.results).toEqual([]);
  });

  it("should initialize with no error", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(result.current.error).toBeNull();
  });

  it("should expose all hook methods", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(typeof result.current.splitMarkdown).toBe("function");
    expect(typeof result.current.split).toBe("function");
    expect(typeof result.current.resetSplit).toBe("function");
  });

  it("should split Markdown successfully", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split(
        "# Project\n\n## Features\n\nFeature one.\n\n## Installation\n\nInstall here."
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results).toHaveLength(3);
    expect(result.current.error).toBeNull();
  });

  it("should use default settings when none are provided", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("# Project\n\n## Features\n\nFeature one.");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results.length).toBeGreaterThan(0);
  });

  it("should accept custom splitting settings", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    const settings = createSettings({
      splitMethod: "lines",
      maxLines: 1,
    });

    act(() => {
      result.current.split("First\nSecond\nThird", settings);
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results).toHaveLength(3);
  });

  it("should handle splitting errors", () => {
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

  it("should clear previous errors after a successful split", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("");
    });

    expect(result.current.status).toBe("error");

    act(() => {
      result.current.split("# Project\n\nSome content.");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
  });

  it("should clear previous results after a failed split", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("# Project\n\nSome content.");
    });

    expect(result.current.results.length).toBeGreaterThan(0);

    act(() => {
      result.current.split("");
    });

    expect(result.current.results).toEqual([]);
    expect(result.current.status).toBe("error");
  });

  it("should return split results using splitMarkdown without updating hook state", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    let splitResults: ReturnType<
      typeof result.current.splitMarkdown
    > = [];

    act(() => {
      splitResults = result.current.splitMarkdown(
        "# Project\n\nSome content."
      );
    });

    expect(splitResults.length).toBeGreaterThan(0);
    expect(result.current.status).toBe("idle");
    expect(result.current.results).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("should throw an error through splitMarkdown for empty content", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    expect(() => {
      result.current.splitMarkdown("");
    }).toThrow("Please provide Markdown content to split.");
  });

  it("should reset status, results and errors", () => {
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

  it("should allow splitting again after reset", () => {
    const { result } = renderHook(() => useMarkdownSplit());

    act(() => {
      result.current.split("# Project\n\nSome content.");
      result.current.resetSplit();
    });

    expect(result.current.status).toBe("idle");

    act(() => {
      result.current.split("# New Project\n\nNew content.");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.results.length).toBeGreaterThan(0);
  });
});
