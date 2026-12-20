
import { describe, expect, it } from "vitest";

import {
  getMarkdownWordCount,
  getMarkdownCharacterCount,
  getMarkdownLineCount,
} from "@/types/markdown";

// --------------------------------------------------
// Word Count
// --------------------------------------------------

describe("getMarkdownWordCount", () => {
  it("should count words in Markdown content", () => {
    expect(
      getMarkdownWordCount("# Hello World\n\nWelcome to ReadmeKit")
    ).toBe(6);
  });

  it("should return zero for empty content", () => {
    expect(getMarkdownWordCount("")).toBe(0);
  });

  it("should return zero for whitespace-only content", () => {
    expect(getMarkdownWordCount("   \n\t  ")).toBe(0);
  });

  it("should ignore leading and trailing whitespace", () => {
    expect(getMarkdownWordCount("  Hello World  ")).toBe(2);
  });

  it("should handle multiple spaces between words", () => {
    expect(getMarkdownWordCount("Hello    World")).toBe(2);
  });

  it("should handle tabs and newlines", () => {
    expect(getMarkdownWordCount("Hello\tWorld\nReadmeKit")).toBe(3);
  });

  it("should count Markdown syntax as part of words", () => {
    expect(getMarkdownWordCount("# **Hello** [World](https://example.com)")).toBe(4);
  });

  it("should count words in code blocks", () => {
    const markdown = "```js\nconst value = 10;\n```";

    expect(getMarkdownWordCount(markdown)).toBe(5);
  });
});

// --------------------------------------------------
// Character Count
// --------------------------------------------------

describe("getMarkdownCharacterCount", () => {
  it("should count characters in content", () => {
    expect(getMarkdownCharacterCount("Hello World")).toBe(11);
  });

  it("should return zero for empty content", () => {
    expect(getMarkdownCharacterCount("")).toBe(0);
  });

  it("should count whitespace characters", () => {
    expect(getMarkdownCharacterCount("Hello World\n")).toBe(12);
  });

  it("should count Markdown syntax characters", () => {
    expect(getMarkdownCharacterCount("# Hello **World**")).toBe(17);
  });

  it("should count leading and trailing spaces", () => {
    expect(getMarkdownCharacterCount("  Hello  ")).toBe(9);
  });

  it("should count line breaks", () => {
    expect(getMarkdownCharacterCount("First\nSecond")).toBe(12);
  });

  it("should count Windows line endings", () => {
    expect(getMarkdownCharacterCount("First\r\nSecond")).toBe(13);
  });

  it("should use JavaScript string length for Unicode characters", () => {
    expect(getMarkdownCharacterCount("Hello 😀")).toBe(8);
  });
});

// --------------------------------------------------
// Line Count
// --------------------------------------------------

describe("getMarkdownLineCount", () => {
  it("should count lines in Markdown content", () => {
    expect(
      getMarkdownLineCount("# Project\n\n## Installation\nInstall here.")
    ).toBe(4);
  });

  it("should return zero for empty content", () => {
    expect(getMarkdownLineCount("")).toBe(0);
  });

  it("should count a single line", () => {
    expect(getMarkdownLineCount("Hello World")).toBe(1);
  });

  it("should count Windows line endings", () => {
    expect(
      getMarkdownLineCount("First\r\nSecond\r\nThird")
    ).toBe(3);
  });

  it("should count consecutive blank lines", () => {
    expect(
      getMarkdownLineCount("First\n\n\nSecond")
    ).toBe(4);
  });

  it("should count a trailing newline as an additional line", () => {
    expect(
      getMarkdownLineCount("First\nSecond\n")
    ).toBe(3);
  });

  it("should count multiple trailing newlines", () => {
    expect(
      getMarkdownLineCount("First\n\n")
    ).toBe(3);
  });

  it("should not split on standalone carriage returns", () => {
    expect(
      getMarkdownLineCount("First\rSecond")
    ).toBe(1);
  });

  it("should count lines containing Markdown code blocks", () => {
    const markdown = "```js\nconst a = 1;\nconst b = 2;\n```";

    expect(getMarkdownLineCount(markdown)).toBe(4);
  });
});
