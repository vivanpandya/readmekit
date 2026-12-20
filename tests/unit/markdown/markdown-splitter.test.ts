
import { describe, expect, it } from "vitest";

import {
  countMarkdownWords,
  countMarkdownLines,
  splitMarkdown,
  splitMarkdownByHeadings,
  splitMarkdownByCharacters,
  splitMarkdownByWords,
  splitMarkdownByLines,
} from "@/lib/markdown/markdown-splitter";

describe("countMarkdownWords", () => {
  it("should count words in a string", () => {
    expect(countMarkdownWords("Hello world from ReadmeKit")).toBe(4);
  });

  it("should return zero for empty content", () => {
    expect(countMarkdownWords("")).toBe(0);
  });

  it("should return zero for whitespace-only content", () => {
    expect(countMarkdownWords("   \n  \t ")).toBe(0);
  });

  it("should ignore leading and trailing whitespace", () => {
    expect(countMarkdownWords("  Hello world  ")).toBe(2);
  });

  it("should count words separated by different whitespace characters", () => {
    expect(countMarkdownWords("Hello\nworld\tfrom ReadmeKit")).toBe(4);
  });

  it("should count Markdown syntax as part of words", () => {
    expect(countMarkdownWords("# Hello **world**")).toBe(3);
  });
});

describe("countMarkdownLines", () => {
  it("should count lines in content", () => {
    expect(countMarkdownLines("First\nSecond\nThird")).toBe(3);
  });

  it("should return zero for empty content", () => {
    expect(countMarkdownLines("")).toBe(0);
  });

  it("should count a single line", () => {
    expect(countMarkdownLines("Hello world")).toBe(1);
  });

  it("should support Windows line endings", () => {
    expect(countMarkdownLines("First\r\nSecond\r\nThird")).toBe(3);
  });

  it("should support classic Mac line endings", () => {
    expect(countMarkdownLines("First\rSecond\rThird")).toBe(3);
  });

  it("should count a trailing newline as an additional line", () => {
    expect(countMarkdownLines("First\nSecond\n")).toBe(3);
  });
});

describe("splitMarkdown - heading method", () => {
  it("should split Markdown by level-two headings by default", () => {
    const markdown = [
      "# My Project",
      "",
      "Introduction content.",
      "",
      "## Installation",
      "",
      "Install instructions.",
      "",
      "## Usage",
      "",
      "Usage instructions.",
    ].join("\n");

    const result = splitMarkdown(markdown);

    expect(result.method).toBe("heading");
    expect(result.totalParts).toBe(3);
    expect(result.parts.map((part) => part.content)).toEqual([
      "# My Project\n\nIntroduction content.",
      "## Installation\n\nInstall instructions.",
      "## Usage\n\nUsage instructions.",
    ]);
  });

  it("should include headings in parts by default", () => {
    const result = splitMarkdown(
      "# Project\n\n## Installation\n\nInstall here."
    );

    expect(result.parts[1].content).toContain("## Installation");
  });

  it("should support excluding headings from parts", () => {
    const result = splitMarkdown(
      "## Installation\n\nInstall here.\n\n## Usage\n\nRun here.",
      { includeHeadingInParts: false }
    );

    expect(result.parts).toHaveLength(2);
    expect(result.parts[0].content).toBe("Install here.");
    expect(result.parts[1].content).toBe("Run here.");
  });

  it("should support custom heading levels", () => {
    const markdown = [
      "# Project",
      "",
      "## Installation",
      "",
      "### Requirements",
      "",
      "Requirements content.",
      "",
      "## Usage",
      "",
      "Usage content.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      headingLevel: 3,
    });

    expect(result.parts).toHaveLength(4);
  });

  it("should not split headings inside fenced code blocks", () => {
    const markdown = [
      "## Installation",
      "",
      "```md",
      "## This is code",
      "```",
      "",
      "## Usage",
      "",
      "Run the application.",
    ].join("\n");

    const result = splitMarkdown(markdown);

    expect(result.parts).toHaveLength(2);
    expect(result.parts[0].content).toContain("## This is code");
  });

  it("should support tilde-fenced code blocks", () => {
    const markdown = [
      "## Installation",
      "",
      "~~~md",
      "## Fake heading",
      "~~~",
      "",
      "## Usage",
      "",
      "Run the application.",
    ].join("\n");

    const result = splitMarkdown(markdown);

    expect(result.parts).toHaveLength(2);
    expect(result.parts[0].content).toContain("## Fake heading");
  });

  it("should return an empty parts array for empty content", () => {
    const result = splitMarkdown("");

    expect(result.parts).toEqual([]);
    expect(result.totalParts).toBe(0);
  });

  it("should return an empty parts array for whitespace-only content", () => {
    const result = splitMarkdown("   \n  ");

    expect(result.parts).toEqual([]);
    expect(result.totalParts).toBe(0);
  });

  it("should normalize Windows line endings", () => {
    const result = splitMarkdown(
      "# Project\r\n\r\n## Installation\r\n\r\nInstall here."
    );

    expect(result.parts).toHaveLength(2);
    expect(result.parts[0].content).toBe("# Project");
    expect(result.parts[1].content).toContain("## Installation");
  });
});

describe("splitMarkdown - characters method", () => {
  it("should split content using maximum character count", () => {
    const result = splitMarkdown(
      "1234567890\n\nabcdefghij",
      {
        method: "characters",
        maxCharacters: 10,
      }
    );

    expect(result.totalParts).toBe(2);
    expect(result.parts.map((part) => part.content)).toEqual([
      "1234567890",
      "abcdefghij",
    ]);
  });

  it("should keep content within the configured limit when possible", () => {
    const result = splitMarkdown(
      "First paragraph\n\nSecond paragraph",
      {
        method: "characters",
        maxCharacters: 17,
      }
    );

    expect(result.totalParts).toBe(2);
    expect(result.parts.every((part) => part.characterCount <= 17)).toBe(true);
  });

  it("should keep oversized indivisible blocks intact", () => {
    const longBlock = "A".repeat(30);

    const result = splitMarkdown(longBlock, {
      method: "characters",
      maxCharacters: 10,
    });

    expect(result.totalParts).toBe(1);
    expect(result.parts[0].content).toBe(longBlock);
  });

  it("should split using the default character limit when not specified", () => {
    const result = splitMarkdown("Short content", {
      method: "characters",
    });

    expect(result.totalParts).toBe(1);
    expect(result.method).toBe("characters");
  });

  it("should preserve code blocks by default", () => {
    const markdown = [
      "First paragraph.",
      "",
      "```js",
      "const value = 123;",
      "console.log(value);",
      "```",
      "",
      "Last paragraph.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      method: "characters",
      maxCharacters: 35,
    });

    const codePart = result.parts.find((part) =>
      part.content.includes("const value")
    );

    expect(codePart).toBeDefined();
    expect(codePart?.content).toContain("```js");
    expect(codePart?.content).toContain("```");
  });

  it("should allow disabling code block preservation", () => {
    const markdown = [
      "First paragraph.",
      "",
      "```js",
      "const value = 123;",
      "```",
      "",
      "Last paragraph.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      method: "characters",
      maxCharacters: 20,
      preserveCodeBlocks: false,
    });

    expect(result.totalParts).toBeGreaterThan(1);
  });
});

describe("splitMarkdown - words method", () => {
  it("should split content using maximum word count", () => {
    const result = splitMarkdown(
      "one two three\n\nfour five six",
      {
        method: "words",
        maxWords: 3,
      }
    );

    expect(result.totalParts).toBe(2);
    expect(result.parts.map((part) => part.wordCount)).toEqual([3, 3]);
  });

  it("should keep oversized indivisible blocks intact", () => {
    const result = splitMarkdown(
      "one two three four five",
      {
        method: "words",
        maxWords: 2,
      }
    );

    expect(result.totalParts).toBe(1);
    expect(result.parts[0].wordCount).toBe(5);
  });

  it("should use the default word limit when not specified", () => {
    const result = splitMarkdown("one two three", {
      method: "words",
    });

    expect(result.method).toBe("words");
    expect(result.totalParts).toBe(1);
  });

  it("should preserve tables by default", () => {
    const markdown = [
      "Introduction paragraph.",
      "",
      "| Name | Value |",
      "| --- | --- |",
      "| First | One |",
      "| Second | Two |",
      "",
      "Final paragraph.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      method: "words",
      maxWords: 5,
    });

    const tablePart = result.parts.find((part) =>
      part.content.includes("| Name | Value |")
    );

    expect(tablePart).toBeDefined();
    expect(tablePart?.content).toContain("| First | One |");
    expect(tablePart?.content).toContain("| Second | Two |");
  });

  it("should allow disabling table preservation", () => {
    const markdown = [
      "Introduction paragraph.",
      "",
      "| Name | Value |",
      "| --- | --- |",
      "| First | One |",
      "| Second | Two |",
      "",
      "Final paragraph.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      method: "words",
      maxWords: 4,
      preserveTables: false,
    });

    expect(result.totalParts).toBeGreaterThan(1);
  });
});

describe("splitMarkdown - lines method", () => {
  it("should split content using maximum line count", () => {
    const result = splitMarkdown(
      "Line one\nLine two\n\nLine three\nLine four",
      {
        method: "lines",
        maxLines: 2,
      }
    );

    expect(result.totalParts).toBe(2);
    expect(result.parts.map((part) => part.content)).toEqual([
      "Line one\nLine two",
      "Line three\nLine four",
    ]);
  });

  it("should preserve code blocks when splitting by lines", () => {
    const markdown = [
      "Introduction.",
      "",
      "```js",
      "const a = 1;",
      "const b = 2;",
      "```",
      "",
      "Conclusion.",
    ].join("\n");

    const result = splitMarkdown(markdown, {
      method: "lines",
      maxLines: 2,
    });

    const codePart = result.parts.find((part) =>
      part.content.includes("const a")
    );

    expect(codePart).toBeDefined();
    expect(codePart?.content).toContain("```js");
    expect(codePart?.content).toContain("```");
  });

  it("should use the default line limit when not specified", () => {
    const result = splitMarkdown("First line\nSecond line", {
      method: "lines",
    });

    expect(result.method).toBe("lines");
    expect(result.totalParts).toBe(1);
  });
});

describe("splitMarkdown metadata", () => {
  it("should generate unique part IDs", () => {
    const result = splitMarkdown(
      "## First\n\nContent one\n\n## Second\n\nContent two"
    );

    expect(result.parts.map((part) => part.id)).toEqual([
      "part-1",
      "part-2",
    ]);
  });

  it("should generate numbered filenames by default", () => {
    const result = splitMarkdown(
      "## First\n\nContent one\n\n## Second\n\nContent two"
    );

    expect(result.parts.map((part) => part.name)).toEqual([
      "README-part-1.md",
      "README-part-2.md",
    ]);
  });

  it("should support a custom output filename prefix", () => {
    const result = splitMarkdown(
      "## First\n\nContent one",
      {
        outputFilePrefix: "My Project",
      }
    );

    expect(result.parts[0].name).toBe("My-Project-1.md");
  });

  it("should sanitize unsafe filename characters", () => {
    const result = splitMarkdown(
      "## First\n\nContent one",
      {
        outputFilePrefix: 'My<>:"/\\|?*Project',
      }
    );

    expect(result.parts[0].name).toBe(
      "My---------Project-1.md"
    );
  });

  it("should use the default filename prefix for an empty prefix", () => {
    const result = splitMarkdown(
      "## First\n\nContent one",
      {
        outputFilePrefix: "   ",
      }
    );

    expect(result.parts[0].name).toBe("README-part-1.md");
  });

  it("should support disabling part numbers in filenames", () => {
    const result = splitMarkdown(
      "## First\n\nContent one\n\n## Second\n\nContent two",
      {
        addPartNumbers: false,
        outputFilePrefix: "Guide",
      }
    );

    expect(result.parts.map((part) => part.name)).toEqual([
      "Guide.md",
      "Guide.md",
    ]);
  });

  it("should generate correct part descriptions", () => {
    const result = splitMarkdown(
      "## First\n\nContent one\n\n## Second\n\nContent two"
    );

    expect(result.parts.map((part) => part.description)).toEqual([
      "Part 1 of 2",
      "Part 2 of 2",
    ]);
  });

  it("should generate correct part indexes", () => {
    const result = splitMarkdown(
      "## First\n\nContent one\n\n## Second\n\nContent two"
    );

    expect(result.parts.map((part) => part.index)).toEqual([1, 2]);
  });

  it("should calculate character counts for each part", () => {
    const result = splitMarkdown("## First\n\nContent one");

    expect(result.parts[0].characterCount).toBe(
      result.parts[0].content.length
    );
  });

  it("should calculate word counts for each part", () => {
    const result = splitMarkdown("## First\n\nContent one");

    expect(result.parts[0].wordCount).toBe(
      countMarkdownWords(result.parts[0].content)
    );
  });

  it("should report the original character count", () => {
    const markdown = "# Project\n\n## Installation\n\nInstall here.";

    const result = splitMarkdown(markdown);

    expect(result.originalCharacters).toBe(markdown.length);
  });

  it("should report the original word count", () => {
    const markdown = "# Project\n\n## Installation\n\nInstall here.";

    const result = splitMarkdown(markdown);

    expect(result.originalWords).toBe(
      countMarkdownWords(markdown)
    );
  });

  it("should report the correct total number of parts", () => {
    const result = splitMarkdown(
      "## First\n\nOne\n\n## Second\n\nTwo"
    );

    expect(result.totalParts).toBe(result.parts.length);
  });
});

describe("splitMarkdown validation", () => {
  it("should throw an error when content is not a string", () => {
    expect(() =>
      splitMarkdown(null as unknown as string)
    ).toThrow("Markdown content must be a string.");
  });

  it("should reject heading levels below one", () => {
    expect(() =>
      splitMarkdown("## Project", {
        headingLevel: 0,
      })
    ).toThrow("Heading level must be between 1 and 6.");
  });

  it("should reject heading levels above six", () => {
    expect(() =>
      splitMarkdown("## Project", {
        headingLevel: 7,
      })
    ).toThrow("Heading level must be between 1 and 6.");
  });

  it("should reject non-integer heading levels", () => {
    expect(() =>
      splitMarkdown("## Project", {
        headingLevel: 2.5,
      })
    ).toThrow("Heading level must be between 1 and 6.");
  });

  it("should reject zero character limits", () => {
    expect(() =>
      splitMarkdown("Content", {
        method: "characters",
        maxCharacters: 0,
      })
    ).toThrow("Split limit must be a positive integer.");
  });

  it("should reject negative character limits", () => {
    expect(() =>
      splitMarkdown("Content", {
        method: "characters",
        maxCharacters: -10,
      })
    ).toThrow("Split limit must be a positive integer.");
  });

  it("should reject non-integer character limits", () => {
    expect(() =>
      splitMarkdown("Content", {
        method: "characters",
        maxCharacters: 2.5,
      })
    ).toThrow("Split limit must be a positive integer.");
  });

  it("should reject zero word limits", () => {
    expect(() =>
      splitMarkdown("Content", {
        method: "words",
        maxWords: 0,
      })
    ).toThrow("Split limit must be a positive integer.");
  });

  it("should reject zero line limits", () => {
    expect(() =>
      splitMarkdown("Content", {
        method: "lines",
        maxLines: 0,
      })
    ).toThrow("Split limit must be a positive integer.");
  });

  it("should allow valid heading levels from one to six", () => {
    for (let level = 1; level <= 6; level++) {
      expect(() =>
        splitMarkdown("# Project", {
          headingLevel: level,
        })
      ).not.toThrow();
    }
  });
});

describe("splitMarkdownByHeadings", () => {
  it("should split content by level-two headings", () => {
    const markdown = [
      "# Project",
      "",
      "Introduction.",
      "",
      "## Installation",
      "",
      "Install instructions.",
      "",
      "## Usage",
      "",
      "Usage instructions.",
    ].join("\n");

    const result = splitMarkdownByHeadings(markdown);

    expect(result).toHaveLength(3);
    expect(result[1]).toContain("## Installation");
    expect(result[2]).toContain("## Usage");
  });

  it("should support a custom heading level", () => {
    const markdown = [
      "# Project",
      "",
      "## Installation",
      "",
      "### Requirements",
      "",
      "Requirements content.",
    ].join("\n");

    const result = splitMarkdownByHeadings(markdown, 3);

    expect(result).toHaveLength(3);
  });

  it("should preserve headings in the returned sections", () => {
    const result = splitMarkdownByHeadings(
      "## Installation\n\nInstall dependencies."
    );

    expect(result[0]).toContain("## Installation");
  });

  it("should return an empty array for empty content", () => {
    expect(splitMarkdownByHeadings("")).toEqual([]);
  });
});

describe("splitMarkdownByCharacters", () => {
  it("should split content by character count", () => {
    const result = splitMarkdownByCharacters(
      "1234567890\n\nabcdefghij",
      10
    );

    expect(result).toHaveLength(2);
    expect(result).toEqual([
      "1234567890",
      "abcdefghij",
    ]);
  });

  it("should use the default character limit", () => {
    const result = splitMarkdownByCharacters("Short content");

    expect(result).toHaveLength(1);
  });

  it("should preserve code blocks by default", () => {
    const result = splitMarkdownByCharacters(
      "```js\nconst value = 1;\n```",
      5
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toContain("```js");
    expect(result[0]).toContain("```");
  });
});

describe("splitMarkdownByWords", () => {
  it("should split content by word count", () => {
    const result = splitMarkdownByWords(
      "one two three\n\nfour five six",
      3
    );

    expect(result).toHaveLength(2);
    expect(result[0]).toBe("one two three");
    expect(result[1]).toBe("four five six");
  });

  it("should use the default word limit", () => {
    const result = splitMarkdownByWords("one two three");

    expect(result).toHaveLength(1);
  });
});

describe("splitMarkdownByLines", () => {
  it("should split content by line count", () => {
    const result = splitMarkdownByLines(
      "Line one\nLine two\n\nLine three\nLine four",
      2
    );

    expect(result).toHaveLength(2);
    expect(result[0]).toBe("Line one\nLine two");
    expect(result[1]).toBe("Line three\nLine four");
  });

  it("should use the default line limit", () => {
    const result = splitMarkdownByLines("First\nSecond");

    expect(result).toHaveLength(1);
  });
});
