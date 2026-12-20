
import { describe, it, expect } from "vitest";
import parseMarkdown, {
  parseMarkdown as parse,
  createHeadingSlug,
  getMarkdownWordCount,
  extractHeadings,
  extractLinks,
  extractImages,
  hasMarkdownHeading,
} from "@/lib/markdown/parser";

describe("Markdown Parser", () => {
  describe("createHeadingSlug", () => {
    it("creates a URL-friendly slug", () => {
      expect(createHeadingSlug("Hello World")).toBe("hello-world");
    });

    it("removes HTML tags and special characters", () => {
      expect(createHeadingSlug("<b>Hello</b> World!")).toBe("hello-world");
    });

    it("normalizes repeated spaces and hyphens", () => {
      expect(createHeadingSlug("  Hello   --- World  ")).toBe(
        "hello-world"
      );
    });

    it("returns an empty string for empty input", () => {
      expect(createHeadingSlug("")).toBe("");
    });
  });

  describe("getMarkdownWordCount", () => {
    it("counts words", () => {
      expect(getMarkdownWordCount("Hello world from Markdown")).toBe(4);
    });

    it("returns zero for empty content", () => {
      expect(getMarkdownWordCount("")).toBe(0);
    });

    it("ignores surrounding whitespace", () => {
      expect(getMarkdownWordCount("  Hello   world  ")).toBe(2);
    });
  });

  describe("parseMarkdown", () => {
    it("parses empty Markdown", () => {
      const result = parse("");

      expect(result.blocks).toEqual([]);
      expect(result.headings).toEqual([]);
      expect(result.links).toEqual([]);
      expect(result.images).toEqual([]);
      expect(result.wordCount).toBe(0);
      expect(result.characterCount).toBe(0);
      expect(result.lineCount).toBe(1);
    });

    it("throws when input is not a string", () => {
      expect(() => parse(null as unknown as string)).toThrow(
        "Markdown content must be a string."
      );
    });

    it("normalizes Windows line endings", () => {
      const result = parse("# Heading\r\n\r\nParagraph");

      expect(result.blocks[0]).toMatchObject({
        type: "heading",
        text: "Heading",
        line: 1,
      });

      expect(result.blocks[1]).toMatchObject({
        type: "paragraph",
        content: "Paragraph",
        line: 3,
      });
    });

    it("parses ATX headings from level one to six", () => {
      const result = parse(
        "# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6"
      );

      expect(result.headings).toHaveLength(6);
      expect(result.headings.map((heading) => heading.level)).toEqual([
        1, 2, 3, 4, 5, 6,
      ]);
    });

    it("parses Setext headings", () => {
      const result = parse("Main Heading\n===\n\nSub Heading\n---");

      expect(result.headings).toHaveLength(2);
      expect(result.headings[0]).toMatchObject({
        level: 1,
        text: "Main Heading",
        line: 1,
      });
      expect(result.headings[1]).toMatchObject({
        level: 2,
        text: "Sub Heading",
        line: 4,
      });
    });

    it("parses paragraphs and joins consecutive lines", () => {
      const result = parse("First line\nSecond line\nThird line");

      expect(result.blocks).toContainEqual({
        type: "paragraph",
        content: "First line\nSecond line\nThird line",
        line: 1,
      });
    });

    it("parses fenced code blocks with a language", () => {
      const result = parse("```typescript\nconst value = 10;\n```");

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "typescript",
        code: "const value = 10;",
        line: 1,
      });
    });

    it("parses code blocks using tilde fences", () => {
      const result = parse("~~~python\nprint('hello')\n~~~");

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "python",
        code: "print('hello')",
      });
    });

    it("parses code blocks without a language", () => {
      const result = parse("```\nhello\n```");

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "",
        code: "hello",
      });
    });

    it("parses unordered lists", () => {
      const result = parse("- Apple\n- Banana\n- Orange");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: false,
        items: ["Apple", "Banana", "Orange"],
        line: 1,
      });
    });

    it("supports different unordered list markers", () => {
      const result = parse("* Apple\n* Banana");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: false,
        items: ["Apple", "Banana"],
      });
    });

    it("parses ordered lists", () => {
      const result = parse("1. First\n2. Second\n3. Third");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: true,
        items: ["First", "Second", "Third"],
      });
    });

    it("parses Markdown tables", () => {
      const result = parse(
        "| Name | Role |\n| --- | --- |\n| Vivan | Developer |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        headers: ["Name", "Role"],
        alignments: ["left", "left"],
        rows: [["Vivan", "Developer"]],
      });
    });

    it("detects table column alignments", () => {
      const result = parse(
        "| Left | Center | Right |\n| :--- | :---: | ---: |\n| A | B | C |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        alignments: ["left", "center", "right"],
      });
    });

    it("handles missing table cells", () => {
      const result = parse(
        "| Name | Role | City |\n| --- | --- | --- |\n| Vivan | Developer |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        rows: [["Vivan", "Developer", ""]],
      });
    });

    it("handles escaped pipes inside table cells", () => {
      const result = parse(
        "| Name | Description |\n| --- | --- |\n| Test | A \\| B |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        rows: [["Test", "A \\| B"]],
      });
    });

    it("parses blockquotes", () => {
      const result = parse("> First line\n> Second line");

      expect(result.blocks[0]).toMatchObject({
        type: "blockquote",
        content: "First line\nSecond line",
        line: 1,
      });
    });

    it("parses thematic breaks", () => {
      const result = parse("---\n\n***\n\n___");

      expect(
        result.blocks.filter((block) => block.type === "thematic-break")
      ).toHaveLength(3);
    });

    it("parses HTML blocks", () => {
      const result = parse("<div>\n<p>Hello</p>\n</div>");

      expect(result.blocks[0]).toMatchObject({
        type: "html",
        content: "<div>\n<p>Hello</p>\n</div>",
        line: 1,
      });
    });

    it("skips blank lines between blocks", () => {
      const result = parse("# Heading\n\n\nParagraph");

      expect(result.blocks).toHaveLength(2);
      expect(result.blocks[0].type).toBe("heading");
      expect(result.blocks[1].type).toBe("paragraph");
    });

    it("returns document statistics", () => {
      const result = parse(
        "# Title\n\nParagraph text\n\n- One\n- Two\n\n```js\ncode\n```\n\n| A | B |\n| --- | --- |\n| 1 | 2 |"
      );

      expect(result.wordCount).toBeGreaterThan(0);
      expect(result.characterCount).toBeGreaterThan(0);
      expect(result.lineCount).toBe(13);
      expect(result.codeBlockCount).toBe(1);
      expect(result.tableCount).toBe(1);
      expect(result.listCount).toBe(1);
    });
  });

  describe("extractHeadings", () => {
    it("extracts headings from Markdown", () => {
      const result = extractHeadings("# First\n\n## Second");

      expect(result).toHaveLength(2);
      expect(result.map((heading) => heading.text)).toEqual([
        "First",
        "Second",
      ]);
    });
  });

  describe("extractLinks", () => {
    it("extracts Markdown links", () => {
      const result = extractLinks(
        '[GitHub](https://github.com "GitHub Home")'
      );

      expect(result).toEqual([
        {
          text: "GitHub",
          url: "https://github.com",
          title: "GitHub Home",
          line: 1,
        },
      ]);
    });

    it("extracts links with angle-bracket URLs", () => {
      const result = extractLinks("[Example](<https://example.com>)");

      expect(result[0].url).toBe("https://example.com");
    });

    it("does not extract links from fenced code blocks", () => {
      const result = extractLinks(
        "```md\n[Fake](https://fake.com)\n```\n[Real](https://real.com)"
      );

      expect(result).toHaveLength(1);
      expect(result[0].text).toBe("Real");
    });

    it("returns an empty array when no links exist", () => {
      expect(extractLinks("No links here")).toEqual([]);
    });
  });

  describe("extractImages", () => {
    it("extracts Markdown images", () => {
      const result = extractImages(
        '![Logo](https://example.com/logo.png "Logo image")'
      );

      expect(result).toEqual([
        {
          alt: "Logo",
          url: "https://example.com/logo.png",
          title: "Logo image",
          line: 1,
        },
      ]);
    });

    it("extracts images with empty alt text", () => {
      const result = extractImages("![](image.png)");

      expect(result[0].alt).toBe("");
      expect(result[0].url).toBe("image.png");
    });

    it("does not extract images from fenced code blocks", () => {
      const result = extractImages(
        "```md\n![Fake](fake.png)\n```\n![Real](real.png)"
      );

      expect(result).toHaveLength(1);
      expect(result[0].url).toBe("real.png");
    });

    it("returns an empty array when no images exist", () => {
      expect(extractImages("No images here")).toEqual([]);
    });
  });

  describe("hasMarkdownHeading", () => {
    it("returns true when heading exists", () => {
      expect(hasMarkdownHeading("# Project Overview", "Project Overview")).toBe(
        true
      );
    });

    it("matches headings case-insensitively", () => {
      expect(hasMarkdownHeading("# ReadmeKit", "readmekit")).toBe(true);
    });

    it("ignores surrounding whitespace in the search text", () => {
      expect(hasMarkdownHeading("# Features", "  Features  ")).toBe(true);
    });

    it("returns false when heading does not exist", () => {
      expect(hasMarkdownHeading("# Introduction", "Installation")).toBe(false);
    });
  });

  describe("default export", () => {
    it("exports parseMarkdown as the default function", () => {
      expect(parseMarkdown).toBe(parse);
    });
  });
});
