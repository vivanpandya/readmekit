
import { describe, it, expect } from "vitest";

import {
  parseMarkdown,
  createHeadingSlug,
  getMarkdownWordCount,
  extractHeadings,
  extractLinks,
  extractImages,
  hasMarkdownHeading,
} from "@/lib/markdown/parser";

import {
  serializeHeading,
  serializeParagraph,
  serializeCodeBlock,
  serializeList,
  serializeTable,
  serializeBlockquote,
  serializeThematicBreak,
  serializeHTML,
  serializeBlock,
  serializeMarkdown,
  blocksToMarkdown,
} from "@/lib/markdown/serializer";

import type {
  ParsedMarkdownBlock,
  MarkdownHeading,
  MarkdownParagraph,
  MarkdownCodeBlock,
  MarkdownList,
  MarkdownTable,
  MarkdownBlockquote,
  MarkdownHTML,
} from "@/lib/markdown/parser";

describe("Markdown Conversion", () => {
  // --------------------------------------------------
  // Heading Slug
  // --------------------------------------------------

  describe("createHeadingSlug", () => {
    it("should convert heading text into a URL-friendly slug", () => {
      expect(createHeadingSlug("Hello World")).toBe("hello-world");
    });

    it("should convert text to lowercase", () => {
      expect(createHeadingSlug("MARKDOWN TEST")).toBe("markdown-test");
    });

    it("should remove special characters", () => {
      expect(createHeadingSlug("Hello, World! @2026")).toBe(
        "hello-world-2026"
      );
    });

    it("should remove HTML tags", () => {
      expect(createHeadingSlug("<strong>Hello</strong> World")).toBe(
        "hello-world"
      );
    });

    it("should replace multiple spaces with a single hyphen", () => {
      expect(createHeadingSlug("Hello    Markdown   World")).toBe(
        "hello-markdown-world"
      );
    });

    it("should remove leading and trailing hyphens", () => {
      expect(createHeadingSlug("--Hello World--")).toBe(
        "hello-world"
      );
    });

    it("should return an empty string for empty input", () => {
      expect(createHeadingSlug("")).toBe("");
    });
  });

  // --------------------------------------------------
  // Word Count
  // --------------------------------------------------

  describe("getMarkdownWordCount", () => {
    it("should count words correctly", () => {
      expect(getMarkdownWordCount("Hello Markdown World")).toBe(3);
    });

    it("should handle multiple spaces and newlines", () => {
      expect(getMarkdownWordCount("Hello   World\nMarkdown")).toBe(3);
    });

    it("should trim leading and trailing whitespace", () => {
      expect(getMarkdownWordCount("  Hello World  ")).toBe(2);
    });

    it("should return zero for empty content", () => {
      expect(getMarkdownWordCount("")).toBe(0);
    });

    it("should return zero for whitespace-only content", () => {
      expect(getMarkdownWordCount("   \n  \t ")).toBe(0);
    });
  });

  // --------------------------------------------------
  // Markdown Parser
  // --------------------------------------------------

  describe("parseMarkdown", () => {
    it("should parse an empty Markdown document", () => {
      const result = parseMarkdown("");

      expect(result.blocks).toEqual([]);
      expect(result.headings).toEqual([]);
      expect(result.links).toEqual([]);
      expect(result.images).toEqual([]);
      expect(result.wordCount).toBe(0);
      expect(result.characterCount).toBe(0);
      expect(result.codeBlockCount).toBe(0);
      expect(result.tableCount).toBe(0);
      expect(result.listCount).toBe(0);
    });

    it("should throw an error for non-string content", () => {
      expect(() => parseMarkdown(null as unknown as string)).toThrow(
        "Markdown content must be a string."
      );
    });

    it("should normalize Windows line endings", () => {
      const result = parseMarkdown("# Hello\r\n\r\nWorld");

      expect(result.blocks[0]).toMatchObject({
        type: "heading",
        text: "Hello",
        line: 1,
      });

      expect(result.blocks[1]).toMatchObject({
        type: "paragraph",
        content: "World",
        line: 3,
      });
    });

    it("should parse ATX headings from level 1 to level 6", () => {
      const result = parseMarkdown(
        "# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6"
      );

      expect(result.headings).toHaveLength(6);

      expect(result.headings.map((heading) => heading.level)).toEqual([
        1, 2, 3, 4, 5, 6,
      ]);
    });

    it("should parse heading text and generate slugs", () => {
      const result = parseMarkdown("# Hello Markdown World");

      expect(result.headings[0]).toMatchObject({
        type: "heading",
        level: 1,
        text: "Hello Markdown World",
        slug: "hello-markdown-world",
        line: 1,
      });
    });

    it("should support optional closing hashes in headings", () => {
      const result = parseMarkdown("## Markdown Heading ##");

      expect(result.headings[0].text).toBe("Markdown Heading");
    });

    it("should parse Setext level 1 headings", () => {
      const result = parseMarkdown("Project Title\n==============");

      expect(result.headings[0]).toMatchObject({
        type: "heading",
        level: 1,
        text: "Project Title",
      });
    });

    it("should parse Setext level 2 headings", () => {
      const result = parseMarkdown("Section Title\n---------------");

      expect(result.headings[0]).toMatchObject({
        type: "heading",
        level: 2,
        text: "Section Title",
      });
    });

    it("should parse paragraphs", () => {
      const result = parseMarkdown("This is a paragraph.");

      expect(result.blocks[0]).toMatchObject({
        type: "paragraph",
        content: "This is a paragraph.",
        line: 1,
      });
    });

    it("should combine consecutive paragraph lines", () => {
      const result = parseMarkdown("First line\nSecond line\nThird line");

      expect(result.blocks[0]).toMatchObject({
        type: "paragraph",
        content: "First line\nSecond line\nThird line",
      });
    });

    it("should ignore blank lines between blocks", () => {
      const result = parseMarkdown(
        "# Heading\n\n\nParagraph"
      );

      expect(result.blocks).toHaveLength(2);
    });

    it("should parse fenced code blocks", () => {
      const result = parseMarkdown(
        "```javascript\nconst value = 10;\n```"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "javascript",
        code: "const value = 10;",
        line: 1,
      });
    });

    it("should parse code blocks with tilde fences", () => {
      const result = parseMarkdown(
        "~~~python\nprint('Hello')\n~~~"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "python",
        code: "print('Hello')",
      });
    });

    it("should parse code blocks without a language", () => {
      const result = parseMarkdown("```\nHello\n```");

      expect(result.blocks[0]).toMatchObject({
        type: "code",
        language: "",
        code: "Hello",
      });
    });

    it("should count code blocks", () => {
      const result = parseMarkdown(
        "```js\none\n```\n\n```python\ntwo\n```"
      );

      expect(result.codeBlockCount).toBe(2);
    });

    it("should parse unordered lists", () => {
      const result = parseMarkdown("- Apple\n- Banana\n- Orange");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: false,
        items: ["Apple", "Banana", "Orange"],
        line: 1,
      });
    });

    it.each(["-", "*", "+"])(
      "should support the %s unordered list marker",
      (marker) => {
        const result = parseMarkdown(
          `${marker} First\n${marker} Second`
        );

        expect(result.blocks[0]).toMatchObject({
          type: "list",
          ordered: false,
          items: ["First", "Second"],
        });
      }
    );

    it("should parse ordered lists", () => {
      const result = parseMarkdown("1. First\n2. Second\n3. Third");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: true,
        items: ["First", "Second", "Third"],
      });
    });

    it("should support parentheses in ordered list markers", () => {
      const result = parseMarkdown("1) First\n2) Second");

      expect(result.blocks[0]).toMatchObject({
        type: "list",
        ordered: true,
        items: ["First", "Second"],
      });
    });

    it("should count lists", () => {
      const result = parseMarkdown(
        "- One\n- Two\n\n1. Three\n2. Four"
      );

      expect(result.listCount).toBe(2);
    });

    it("should parse Markdown tables", () => {
      const result = parseMarkdown(
        "| Name | Role |\n| --- | --- |\n| Vivan | Developer |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        headers: ["Name", "Role"],
        alignments: ["left", "left"],
        rows: [["Vivan", "Developer"]],
      });
    });

    it("should detect table column alignments", () => {
      const result = parseMarkdown(
        "| Left | Center | Right |\n| :--- | :---: | ---: |\n| A | B | C |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        alignments: ["left", "center", "right"],
      });
    });

    it("should fill missing table cells with empty strings", () => {
      const result = parseMarkdown(
        "| A | B | C |\n| --- | --- | --- |\n| One | Two |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        rows: [["One", "Two", ""]],
      });
    });

    it("should ignore extra table cells beyond the header count", () => {
      const result = parseMarkdown(
        "| A | B |\n| --- | --- |\n| One | Two | Three |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        rows: [["One", "Two"]],
      });
    });

    it("should count tables", () => {
      const result = parseMarkdown(
        "| A | B |\n| --- | --- |\n| 1 | 2 |"
      );

      expect(result.tableCount).toBe(1);
    });

    it("should parse escaped pipes inside table cells", () => {
      const result = parseMarkdown(
        "| Name | Value |\n| --- | --- |\n| A\\|B | Test |"
      );

      expect(result.blocks[0]).toMatchObject({
        type: "table",
        rows: [["A\\|B", "Test"]],
      });
    });

    it("should parse blockquotes", () => {
      const result = parseMarkdown("> First line\n> Second line");

      expect(result.blocks[0]).toMatchObject({
        type: "blockquote",
        content: "First line\nSecond line",
        line: 1,
      });
    });

    it("should parse thematic breaks", () => {
      const result = parseMarkdown("---");

      expect(result.blocks[0]).toMatchObject({
        type: "thematic-break",
        line: 1,
      });
    });

    it.each(["---", "***", "___"])(
      "should recognize %s as a thematic break",
      (separator) => {
        const result = parseMarkdown(separator);

        expect(result.blocks[0].type).toBe("thematic-break");
      }
    );

    it("should parse HTML blocks", () => {
      const result = parseMarkdown("<div>\nHello\n</div>");

      expect(result.blocks[0]).toMatchObject({
        type: "html",
        content: "<div>\nHello\n</div>",
        line: 1,
      });
    });

    it("should calculate document statistics", () => {
      const markdown = [
        "# Project",
        "",
        "Hello world",
        "",
        "- One",
        "- Two",
        "",
        "```js",
        "const x = 1;",
        "```",
      ].join("\n");

      const result = parseMarkdown(markdown);

      expect(result.wordCount).toBeGreaterThan(0);
      expect(result.characterCount).toBe(markdown.length);
      expect(result.lineCount).toBe(10);
      expect(result.codeBlockCount).toBe(1);
      expect(result.listCount).toBe(1);
    });

    it("should preserve original line numbers", () => {
      const result = parseMarkdown("\n\n# Heading\n\nParagraph");

      expect(result.blocks[0].line).toBe(3);
      expect(result.blocks[1].line).toBe(5);
    });
  });

  // --------------------------------------------------
  // Link and Image Extraction
  // --------------------------------------------------

  describe("extractLinks", () => {
    it("should extract Markdown links", () => {
      const result = extractLinks(
        '[GitHub](https://github.com "GitHub Homepage")'
      );

      expect(result).toEqual([
        {
          text: "GitHub",
          url: "https://github.com",
          title: "GitHub Homepage",
          line: 1,
        },
      ]);
    });

    it("should extract links without titles", () => {
      const result = extractLinks("[Docs](https://example.com)");

      expect(result[0]).toMatchObject({
        text: "Docs",
        url: "https://example.com",
        line: 1,
      });
    });

    it("should extract links with angle-bracket URLs", () => {
      const result = extractLinks(
        "[Docs](<https://example.com/docs>)"
      );

      expect(result[0].url).toBe("https://example.com/docs");
    });

    it("should extract multiple links", () => {
      const result = extractLinks(
        "[One](https://one.com) and [Two](https://two.com)"
      );

      expect(result).toHaveLength(2);
    });

    it("should not extract links from fenced code blocks", () => {
      const result = extractLinks(
        "```md\n[Example](https://example.com)\n```\n[Real](https://real.com)"
      );

      expect(result).toHaveLength(1);
      expect(result[0].text).toBe("Real");
    });

    it("should not treat images as links", () => {
      const result = extractLinks(
        "![Preview](https://example.com/image.png)"
      );

      expect(result).toEqual([]);
    });

    it("should preserve link line numbers", () => {
      const result = extractLinks(
        "First line\n\n[Docs](https://example.com)"
      );

      expect(result[0].line).toBe(3);
    });
  });

  describe("extractImages", () => {
    it("should extract Markdown images", () => {
      const result = extractImages(
        '![Preview](https://example.com/image.png "Screenshot")'
      );

      expect(result).toEqual([
        {
          alt: "Preview",
          url: "https://example.com/image.png",
          title: "Screenshot",
          line: 1,
        },
      ]);
    });

    it("should extract images without alt text", () => {
      const result = extractImages(
        "![](https://example.com/image.png)"
      );

      expect(result[0]).toMatchObject({
        alt: "",
        url: "https://example.com/image.png",
      });
    });

    it("should extract multiple images", () => {
      const result = extractImages(
        "![One](one.png)\n![Two](two.png)"
      );

      expect(result).toHaveLength(2);
    });

    it("should not extract images from fenced code blocks", () => {
      const result = extractImages(
        "```md\n![Fake](fake.png)\n```\n![Real](real.png)"
      );

      expect(result).toHaveLength(1);
      expect(result[0].alt).toBe("Real");
    });

    it("should preserve image line numbers", () => {
      const result = extractImages(
        "First line\n\n![Preview](image.png)"
      );

      expect(result[0].line).toBe(3);
    });
  });

  describe("extractHeadings", () => {
    it("should extract headings from Markdown", () => {
      const result = extractHeadings("# One\n\n## Two");

      expect(result).toHaveLength(2);
      expect(result.map((heading) => heading.text)).toEqual([
        "One",
        "Two",
      ]);
    });
  });

  describe("hasMarkdownHeading", () => {
    it("should return true when a heading exists", () => {
      expect(hasMarkdownHeading("# Project\n\nContent", "Project")).toBe(
        true
      );
    });

    it("should ignore heading text case", () => {
      expect(hasMarkdownHeading("# Project", "project")).toBe(true);
    });

    it("should trim the requested heading text", () => {
      expect(hasMarkdownHeading("# Project", "  Project  ")).toBe(true);
    });

    it("should return false when a heading does not exist", () => {
      expect(hasMarkdownHeading("# Project", "Installation")).toBe(false);
    });
  });

  // --------------------------------------------------
  // Individual Serializers
  // --------------------------------------------------

  describe("serializeHeading", () => {
    const heading: MarkdownHeading = {
      type: "heading",
      level: 2,
      text: "Installation",
      slug: "installation",
      line: 1,
    };

    it("should serialize an ATX heading", () => {
      expect(serializeHeading(heading)).toBe("## Installation");
    });

    it("should serialize a Setext level 1 heading", () => {
      expect(
        serializeHeading({ ...heading, level: 1 }, "setext")
      ).toBe("Installation\n============");
    });

    it("should serialize a Setext level 2 heading", () => {
      expect(serializeHeading(heading, "setext")).toBe(
        "Installation\n------------"
      );
    });

    it("should use ATX style for Setext levels above 2", () => {
      expect(
        serializeHeading({ ...heading, level: 3 }, "setext")
      ).toBe("### Installation");
    });

    it("should clamp heading levels to a maximum of six", () => {
      expect(
        serializeHeading({ ...heading, level: 10 })
      ).toBe("###### Installation");
    });

    it("should clamp heading levels to a minimum of one", () => {
      expect(
        serializeHeading({ ...heading, level: 0 })
      ).toBe("# Installation");
    });

    it("should return an empty string for empty heading text", () => {
      expect(
        serializeHeading({ ...heading, text: "   " })
      ).toBe("");
    });
  });

  describe("serializeParagraph", () => {
    it("should serialize paragraph content", () => {
      const paragraph: MarkdownParagraph = {
        type: "paragraph",
        content: "Hello Markdown",
        line: 1,
      };

      expect(serializeParagraph(paragraph)).toBe("Hello Markdown");
    });

    it("should trim paragraph whitespace", () => {
      const paragraph: MarkdownParagraph = {
        type: "paragraph",
        content: "  Hello World  ",
        line: 1,
      };

      expect(serializeParagraph(paragraph)).toBe("Hello World");
    });
  });

  describe("serializeCodeBlock", () => {
    const codeBlock: MarkdownCodeBlock = {
      type: "code",
      language: "typescript",
      code: "const value = 10;",
      line: 1,
    };

    it("should serialize a fenced code block", () => {
      expect(serializeCodeBlock(codeBlock)).toBe(
        "```typescript\nconst value = 10;\n```"
      );
    });

    it("should support indented code blocks", () => {
      expect(
        serializeCodeBlock(codeBlock, "indented")
      ).toBe("    const value = 10;");
    });

    it("should preserve multiline code", () => {
      const result = serializeCodeBlock({
        ...codeBlock,
        code: "const a = 1;\nconst b = 2;",
      });

      expect(result).toContain("const a = 1;\nconst b = 2;");
    });

    it("should use a longer fence when code contains backticks", () => {
      const result = serializeCodeBlock({
        ...codeBlock,
        code: "const value = `hello`;",
      });

      expect(result).toBe(
        "````typescript\nconst value = `hello`;\n````"
      );
    });

    it("should support an empty language", () => {
      const result = serializeCodeBlock({
        ...codeBlock,
        language: "",
      });

      expect(result).toBe("```\nconst value = 10;\n```");
    });
  });

  describe("serializeList", () => {
    const unorderedList: MarkdownList = {
      type: "list",
      ordered: false,
      items: ["Apple", "Banana", "Orange"],
      line: 1,
    };

    it("should serialize unordered lists using hyphens", () => {
      expect(serializeList(unorderedList)).toBe(
        "- Apple\n- Banana\n- Orange"
      );
    });

    it.each(["-", "*", "+"] as const)(
      "should support %s bullet markers",
      (marker) => {
        expect(serializeList(unorderedList, marker)).toBe(
          `${marker} Apple\n${marker} Banana\n${marker} Orange`
        );
      }
    );

    it("should serialize ordered lists with sequential numbering", () => {
      expect(
        serializeList({ ...unorderedList, ordered: true })
      ).toBe("1. Apple\n2. Banana\n3. Orange");
    });

    it("should trim list item whitespace", () => {
      expect(
        serializeList({
          ...unorderedList,
          items: [" Apple ", " Banana "],
        })
      ).toBe("- Apple\n- Banana");
    });

    it("should serialize an empty list", () => {
      expect(
        serializeList({ ...unorderedList, items: [] })
      ).toBe("");
    });
  });

  describe("serializeTable", () => {
    const table: MarkdownTable = {
      type: "table",
      headers: ["Name", "Role", "Location"],
      alignments: ["left", "center", "right"],
      rows: [
        ["Vivan", "Developer", "Gandhinagar"],
        ["Alex", "Designer", "London"],
      ],
      line: 1,
    };

    it("should serialize table headers and rows", () => {
      expect(serializeTable(table)).toBe(
        [
          "| Name | Role | Location |",
          "| --- | :---: | ---: |",
          "| Vivan | Developer | Gandhinagar |",
          "| Alex | Designer | London |",
        ].join("\n")
      );
    });

    it("should return an empty string when there are no headers", () => {
      expect(
        serializeTable({ ...table, headers: [] })
      ).toBe("");
    });

    it("should default missing alignments to left", () => {
      expect(
        serializeTable({
          ...table,
          headers: ["Name", "Role"],
          alignments: ["left"],
          rows: [],
        })
      ).toContain("| --- | --- |");
    });

    it("should escape pipe characters in cells", () => {
      const result = serializeTable({
        ...table,
        headers: ["Name | Role"],
        alignments: ["left"],
        rows: [["Developer | Designer"]],
      });

      expect(result).toContain("Name \\| Role");
      expect(result).toContain("Developer \\| Designer");
    });

    it("should convert newlines in cells into HTML breaks", () => {
      const result = serializeTable({
        ...table,
        headers: ["Description"],
        alignments: ["left"],
        rows: [["First line\nSecond line"]],
      });

      expect(result).toContain("First line<br>Second line");
    });

    it("should escape backslashes in cells", () => {
      const result = serializeTable({
        ...table,
        headers: ["Path"],
        alignments: ["left"],
        rows: [["C:\\Users\\Project"]],
      });

      expect(result).toContain("C:\\\\Users\\\\Project");
    });

    it("should fill missing row cells with empty strings", () => {
      const result = serializeTable({
        ...table,
        headers: ["A", "B", "C"],
        alignments: ["left", "left", "left"],
        rows: [["One"]],
      });

      expect(result).toContain("| One |  |  |");
    });

    it("should ignore extra row cells", () => {
      const result = serializeTable({
        ...table,
        headers: ["A", "B"],
        alignments: ["left", "left"],
        rows: [["One", "Two", "Three"]],
      });

      expect(result).toContain("| One | Two |");
      expect(result).not.toContain("Three");
    });
  });

  describe("serializeBlockquote", () => {
    it("should serialize a blockquote", () => {
      const blockquote: MarkdownBlockquote = {
        type: "blockquote",
        content: "Hello World",
        line: 1,
      };

      expect(serializeBlockquote(blockquote)).toBe("> Hello World");
    });

    it("should prefix every line with a blockquote marker", () => {
      const blockquote: MarkdownBlockquote = {
        type: "blockquote",
        content: "First\nSecond",
        line: 1,
      };

      expect(serializeBlockquote(blockquote)).toBe(
        "> First\n> Second"
      );
    });
  });

  describe("serializeThematicBreak", () => {
    it("should serialize a thematic break", () => {
      expect(serializeThematicBreak()).toBe("---");
    });
  });

  describe("serializeHTML", () => {
    it("should serialize HTML content", () => {
      const html: MarkdownHTML = {
        type: "html",
        content: "<div>Hello</div>",
        line: 1,
      };

      expect(serializeHTML(html)).toBe("<div>Hello</div>");
    });

    it("should trim HTML whitespace", () => {
      const html: MarkdownHTML = {
        type: "html",
        content: "  <div>Hello</div>  ",
        line: 1,
      };

      expect(serializeHTML(html)).toBe("<div>Hello</div>");
    });
  });

  // --------------------------------------------------
  // Block Serialization
  // --------------------------------------------------

  describe("serializeBlock", () => {
    it("should serialize heading blocks", () => {
      const block: MarkdownHeading = {
        type: "heading",
        level: 1,
        text: "Project",
        slug: "project",
        line: 1,
      };

      expect(serializeBlock(block)).toBe("# Project");
    });

    it("should serialize paragraph blocks", () => {
      const block: MarkdownParagraph = {
        type: "paragraph",
        content: "Description",
        line: 1,
      };

      expect(serializeBlock(block)).toBe("Description");
    });

    it("should serialize code blocks", () => {
      const block: MarkdownCodeBlock = {
        type: "code",
        language: "js",
        code: "console.log('Hello');",
        line: 1,
      };

      expect(serializeBlock(block)).toContain("```js");
    });

    it("should serialize list blocks", () => {
      const block: MarkdownList = {
        type: "list",
        ordered: false,
        items: ["One", "Two"],
        line: 1,
      };

      expect(serializeBlock(block)).toBe("- One\n- Two");
    });

    it("should serialize table blocks", () => {
      const block: MarkdownTable = {
        type: "table",
        headers: ["Name"],
        alignments: ["left"],
        rows: [["Vivan"]],
        line: 1,
      };

      expect(serializeBlock(block)).toContain("| Vivan |");
    });

    it("should serialize blockquote blocks", () => {
      const block: MarkdownBlockquote = {
        type: "blockquote",
        content: "Quote",
        line: 1,
      };

      expect(serializeBlock(block)).toBe("> Quote");
    });

    it("should serialize thematic break blocks", () => {
      const block: ParsedMarkdownBlock = {
        type: "thematic-break",
        line: 1,
      };

      expect(serializeBlock(block)).toBe("---");
    });

    it("should serialize HTML blocks", () => {
      const block: MarkdownHTML = {
        type: "html",
        content: "<div>HTML</div>",
        line: 1,
      };

      expect(serializeBlock(block)).toBe("<div>HTML</div>");
    });

    it("should apply custom serialization options", () => {
      const block: MarkdownHeading = {
        type: "heading",
        level: 1,
        text: "Project",
        slug: "project",
        line: 1,
      };

      expect(
        serializeBlock(block, { headingStyle: "setext" })
      ).toBe("Project\n=======");
    });
  });

  // --------------------------------------------------
  // Complete Markdown Serialization
  // --------------------------------------------------

  describe("serializeMarkdown", () => {
    const blocks: ParsedMarkdownBlock[] = [
      {
        type: "heading",
        level: 1,
        text: "Project",
        slug: "project",
        line: 1,
      },
      {
        type: "paragraph",
        content: "Project description.",
        line: 3,
      },
    ];

    it("should serialize multiple Markdown blocks", () => {
      const result = serializeMarkdown(blocks);

      expect(result.markdown).toBe(
        "# Project\n\n\nProject description.\n"
      );
    });

    it("should preserve a trailing newline by default", () => {
      const result = serializeMarkdown(blocks);

      expect(result.markdown.endsWith("\n")).toBe(true);
    });

    it("should remove trailing newlines when disabled", () => {
      const result = serializeMarkdown(blocks, {
        preserveTrailingNewline: false,
      });

      expect(result.markdown.endsWith("\n")).toBe(false);
    });

    it("should support custom blank lines between blocks", () => {
      const result = serializeMarkdown(blocks, {
        blankLinesBetweenBlocks: 0,
      });

      expect(result.markdown).toBe(
        "# Project\nProject description.\n"
      );
    });

    it("should support one blank line between blocks", () => {
      const result = serializeMarkdown(blocks, {
        blankLinesBetweenBlocks: 1,
      });

      expect(result.markdown).toBe(
        "# Project\n\nProject description.\n"
      );
    });

    it("should throw an error for negative blank line values", () => {
      expect(() =>
        serializeMarkdown(blocks, {
          blankLinesBetweenBlocks: -1,
        })
      ).toThrow(
        "Blank lines between blocks must be a non-negative integer."
      );
    });

    it("should throw an error for non-integer blank line values", () => {
      expect(() =>
        serializeMarkdown(blocks, {
          blankLinesBetweenBlocks: 1.5,
        })
      ).toThrow(
        "Blank lines between blocks must be a non-negative integer."
      );
    });

    it("should filter empty serialized blocks", () => {
      const result = serializeMarkdown([
        {
          type: "heading",
          level: 1,
          text: "",
          slug: "",
          line: 1,
        },
        {
          type: "paragraph",
          content: "Content",
          line: 2,
        },
      ]);

      expect(result.blockCount).toBe(1);
      expect(result.markdown).toBe("Content\n");
    });

    it("should return empty Markdown for an empty block array", () => {
      const result = serializeMarkdown([]);

      expect(result.markdown).toBe("");
      expect(result.blockCount).toBe(0);
      expect(result.characterCount).toBe(0);
      expect(result.wordCount).toBe(0);
    });

    it("should calculate block count", () => {
      const result = serializeMarkdown(blocks);

      expect(result.blockCount).toBe(2);
    });

    it("should calculate character count", () => {
      const result = serializeMarkdown(blocks);

      expect(result.characterCount).toBe(result.markdown.length);
    });

    it("should calculate word count", () => {
      const result = serializeMarkdown(blocks);

      expect(result.wordCount).toBeGreaterThan(0);
    });

    it("should apply custom heading, bullet and code styles", () => {
      const result = serializeMarkdown(
        [
          {
            type: "heading",
            level: 1,
            text: "Project",
            slug: "project",
            line: 1,
          },
          {
            type: "list",
            ordered: false,
            items: ["One", "Two"],
            line: 2,
          },
          {
            type: "code",
            language: "js",
            code: "const x = 1;",
            line: 3,
          },
        ],
        {
          headingStyle: "setext",
          bulletStyle: "*",
          codeBlockStyle: "indented",
          blankLinesBetweenBlocks: 0,
        }
      );

      expect(result.markdown).toContain("Project\n=======");
      expect(result.markdown).toContain("* One\n* Two");
      expect(result.markdown).toContain("    const x = 1;");
    });
  });

  // --------------------------------------------------
  // blocksToMarkdown
  // --------------------------------------------------

  describe("blocksToMarkdown", () => {
    it("should convert blocks directly into a Markdown string", () => {
      const blocks: ParsedMarkdownBlock[] = [
        {
          type: "heading",
          level: 1,
          text: "Hello",
          slug: "hello",
          line: 1,
        },
        {
          type: "paragraph",
          content: "Welcome to the project.",
          line: 2,
        },
      ];

      const result = blocksToMarkdown(blocks);

      expect(result).toContain("# Hello");
      expect(result).toContain("Welcome to the project.");
      expect(typeof result).toBe("string");
    });

    it("should support custom serialization options", () => {
      const blocks: ParsedMarkdownBlock[] = [
        {
          type: "heading",
          level: 1,
          text: "Hello",
          slug: "hello",
          line: 1,
        },
      ];

      expect(
        blocksToMarkdown(blocks, {
          headingStyle: "setext",
        })
      ).toBe("Hello\n=====\n");
    });

    it("should return an empty string for empty blocks", () => {
      expect(blocksToMarkdown([])).toBe("");
    });
  });

  // --------------------------------------------------
  // Parse and Serialize Integration
  // --------------------------------------------------

  describe("Parse and Serialize Integration", () => {
    it("should parse and serialize a simple Markdown document", () => {
      const original = "# Project\n\nA sample description.";

      const parsed = parseMarkdown(original);
      const serialized = blocksToMarkdown(parsed.blocks);

      expect(serialized).toContain("# Project");
      expect(serialized).toContain("A sample description.");
    });

    it("should preserve headings, lists and code blocks", () => {
      const original = [
        "# Project",
        "",
        "- Feature One",
        "- Feature Two",
        "",
        "```js",
        "console.log('Hello');",
        "```",
      ].join("\n");

      const parsed = parseMarkdown(original);
      const serialized = blocksToMarkdown(parsed.blocks);

      expect(serialized).toContain("# Project");
      expect(serialized).toContain("- Feature One");
      expect(serialized).toContain("- Feature Two");
      expect(serialized).toContain("```js");
      expect(serialized).toContain("console.log('Hello');");
    });

    it("should preserve table content through parsing and serialization", () => {
      const original = [
        "| Name | Role |",
        "| --- | :---: |",
        "| Vivan | Developer |",
      ].join("\n");

      const parsed = parseMarkdown(original);
      const serialized = blocksToMarkdown(parsed.blocks);

      expect(serialized).toContain("| Name | Role |");
      expect(serialized).toContain("| --- | :---: |");
      expect(serialized).toContain("| Vivan | Developer |");
    });

    it("should preserve heading extraction after serialization", () => {
      const original = "# Introduction\n\n## Installation";

      const parsed = parseMarkdown(original);
      const serialized = blocksToMarkdown(parsed.blocks);
      const headings = extractHeadings(serialized);

      expect(headings.map((heading) => heading.text)).toEqual([
        "Introduction",
        "Installation",
      ]);
    });
  });
});
