
import { describe, expect, it } from "vitest";

import {
  extractLinks,
  extractImages,
  parseMarkdown,
} from "@/lib/markdown/parser";

describe("extractLinks", () => {
  it("should extract a basic Markdown link", () => {
    const result = extractLinks(
      "[Google](https://google.com)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Google");
    expect(result[0].url).toBe("https://google.com");
    expect(result[0].line).toBe(1);
  });

  it("should extract multiple links", () => {
    const result = extractLinks(
      "[Google](https://google.com)\n[GitHub](https://github.com)"
    );

    expect(result).toHaveLength(2);
    expect(result.map((link) => link.text)).toEqual([
      "Google",
      "GitHub",
    ]);
  });

  it("should extract links with their titles", () => {
    const result = extractLinks(
      '[Google](https://google.com "Search Engine")'
    );

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Search Engine");
  });

  it("should extract links without titles", () => {
    const result = extractLinks(
      "[GitHub](https://github.com)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].title).toBeUndefined();
  });

  it("should extract links with angle-bracket URLs", () => {
    const result = extractLinks(
      "[Documentation](<https://example.com/docs>)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].url).toBe("https://example.com/docs");
  });

  it("should preserve the link text", () => {
    const result = extractLinks(
      "[Read the Documentation](https://example.com)"
    );

    expect(result[0].text).toBe("Read the Documentation");
  });

  it("should preserve URLs with query parameters", () => {
    const result = extractLinks(
      "[Search](https://example.com/search?q=markdown)"
    );

    expect(result[0].url).toBe(
      "https://example.com/search?q=markdown"
    );
  });

  it("should preserve URLs with fragments", () => {
    const result = extractLinks(
      "[Installation](https://example.com/docs#installation)"
    );

    expect(result[0].url).toBe(
      "https://example.com/docs#installation"
    );
  });

  it("should extract links with relative URLs", () => {
    const result = extractLinks(
      "[Guide](./docs/guide.md)"
    );

    expect(result[0].url).toBe("./docs/guide.md");
  });

  it("should extract links with root-relative URLs", () => {
    const result = extractLinks(
      "[About](/about)"
    );

    expect(result[0].url).toBe("/about");
  });

  it("should extract multiple links from the same line", () => {
    const result = extractLinks(
      "[Google](https://google.com) and [GitHub](https://github.com)"
    );

    expect(result).toHaveLength(2);
    expect(result.map((link) => link.text)).toEqual([
      "Google",
      "GitHub",
    ]);
  });

  it("should record the correct one-based line numbers", () => {
    const result = extractLinks(
      "First line\n[Google](https://google.com)\nThird line\n[GitHub](https://github.com)"
    );

    expect(result.map((link) => link.line)).toEqual([2, 4]);
  });

  it("should ignore links inside fenced code blocks", () => {
    const result = extractLinks(
      [
        "[Real](https://real.com)",
        "",
        "```md",
        "[Fake](https://fake.com)",
        "```",
        "",
        "[Another](https://another.com)",
      ].join("\n")
    );

    expect(result.map((link) => link.text)).toEqual([
      "Real",
      "Another",
    ]);
  });

  it("should ignore links inside tilde-fenced code blocks", () => {
    const result = extractLinks(
      [
        "~~~md",
        "[Fake](https://fake.com)",
        "~~~",
        "[Real](https://real.com)",
      ].join("\n")
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Real");
  });

  it("should support code fences containing more than three characters", () => {
    const result = extractLinks(
      [
        "````md",
        "[Fake](https://fake.com)",
        "````",
        "[Real](https://real.com)",
      ].join("\n")
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Real");
  });

  it("should ignore links inside an unclosed code block", () => {
    const result = extractLinks(
      "```md\n[Fake](https://fake.com)"
    );

    expect(result).toEqual([]);
  });

  it("should not extract Markdown images as regular links", () => {
    const result = extractLinks(
      "![Logo](https://example.com/logo.png)"
    );

    expect(result).toEqual([]);
  });

  it("should extract normal links alongside images", () => {
    const result = extractLinks(
      "![Logo](https://example.com/logo.png) [Website](https://example.com)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Website");
  });

  it("should return an empty array when no links exist", () => {
    expect(
      extractLinks("This document contains no links.")
    ).toEqual([]);
  });

  it("should return an empty array for empty content", () => {
    expect(extractLinks("")).toEqual([]);
  });

  it("should ignore malformed Markdown links", () => {
    const result = extractLinks(
      "[Missing URL]()\n[Missing closing parenthesis](https://example.com"
    );

    expect(result).toEqual([]);
  });
});

describe("extractImages", () => {
  it("should extract a Markdown image", () => {
    const result = extractImages(
      "![Logo](https://example.com/logo.png)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].alt).toBe("Logo");
    expect(result[0].url).toBe(
      "https://example.com/logo.png"
    );
    expect(result[0].line).toBe(1);
  });

  it("should extract an image with a title", () => {
    const result = extractImages(
      '![Logo](https://example.com/logo.png "Project Logo")'
    );

    expect(result[0].title).toBe("Project Logo");
  });

  it("should support images with empty alt text", () => {
    const result = extractImages(
      "![](https://example.com/image.png)"
    );

    expect(result).toHaveLength(1);
    expect(result[0].alt).toBe("");
  });

  it("should support angle-bracket image URLs", () => {
    const result = extractImages(
      "![Logo](<https://example.com/logo.png>)"
    );

    expect(result[0].url).toBe(
      "https://example.com/logo.png"
    );
  });

  it("should extract multiple images", () => {
    const result = extractImages(
      "![First](first.png)\n![Second](second.png)"
    );

    expect(result).toHaveLength(2);
    expect(result.map((image) => image.alt)).toEqual([
      "First",
      "Second",
    ]);
  });

  it("should record image line numbers", () => {
    const result = extractImages(
      "First line\n![Logo](logo.png)\nThird line"
    );

    expect(result[0].line).toBe(2);
  });

  it("should ignore images inside fenced code blocks", () => {
    const result = extractImages(
      [
        "![Real](real.png)",
        "```md",
        "![Fake](fake.png)",
        "```",
      ].join("\n")
    );

    expect(result).toHaveLength(1);
    expect(result[0].alt).toBe("Real");
  });

  it("should ignore images inside tilde-fenced code blocks", () => {
    const result = extractImages(
      [
        "~~~md",
        "![Fake](fake.png)",
        "~~~",
        "![Real](real.png)",
      ].join("\n")
    );

    expect(result).toHaveLength(1);
    expect(result[0].alt).toBe("Real");
  });

  it("should return an empty array when no images exist", () => {
    expect(extractImages("No images here.")).toEqual([]);
  });
});

describe("parseMarkdown link integration", () => {
  it("should include extracted links in the parsing result", () => {
    const result = parseMarkdown(
      "# Project\n\n[GitHub](https://github.com)"
    );

    expect(result.links).toHaveLength(1);
    expect(result.links[0].text).toBe("GitHub");
    expect(result.links[0].url).toBe("https://github.com");
  });

  it("should include extracted images in the parsing result", () => {
    const result = parseMarkdown(
      "![Logo](https://example.com/logo.png)"
    );

    expect(result.images).toHaveLength(1);
    expect(result.images[0].alt).toBe("Logo");
  });

  it("should extract links and images independently", () => {
    const result = parseMarkdown(
      "[Website](https://example.com)\n\n![Logo](logo.png)"
    );

    expect(result.links).toHaveLength(1);
    expect(result.images).toHaveLength(1);
  });

  it("should not include links from fenced code blocks", () => {
    const result = parseMarkdown(
      "```md\n[Fake](https://fake.com)\n```\n\n[Real](https://real.com)"
    );

    expect(result.links).toHaveLength(1);
    expect(result.links[0].text).toBe("Real");
  });

  it("should preserve link line numbers in the complete result", () => {
    const result = parseMarkdown(
      "# Project\n\n[GitHub](https://github.com)"
    );

    expect(result.links[0].line).toBe(3);
  });
});
