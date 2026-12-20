
import { expect } from "@playwright/test";

/**
 * Markdown heading information.
 */
export interface MarkdownHeading {
  level: number;
  text: string;
  line: number;
}

/**
 * Markdown section information.
 */
export interface MarkdownSection {
  heading: MarkdownHeading | null;
  content: string;
}

/**
 * Markdown table information.
 */
export interface MarkdownTable {
  headers: string[];
  rows: string[][];
  alignments: Array<"left" | "center" | "right">;
}

/**
 * Markdown link information.
 */
export interface MarkdownLink {
  text: string;
  url: string;
}

/**
 * Markdown image information.
 */
export interface MarkdownImage {
  alt: string;
  url: string;
}

/**
 * Normalizes line endings and whitespace.
 */
export function normalizeMarkdown(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, "\n")
    .replace(/\u00A0/g, " ")
    .trim();
}

/**
 * Removes excessive blank lines.
 */
export function removeExcessiveBlankLines(
  markdown: string
): string {
  return markdown.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Extracts Markdown headings.
 */
export function extractMarkdownHeadings(
  markdown: string
): MarkdownHeading[] {
  const lines = normalizeMarkdown(markdown).split("\n");
  const headings: MarkdownHeading[] = [];

  let insideCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  lines.forEach((line, index) => {
    const fence = line.match(/^\s*(`{3,}|~{3,})/);

    if (fence) {
      const currentFence = fence[1][0];
      const currentLength = fence[1].length;

      if (!insideCodeBlock) {
        insideCodeBlock = true;
        fenceCharacter = currentFence;
        fenceLength = currentLength;
      } else if (
        currentFence === fenceCharacter &&
        currentLength >= fenceLength
      ) {
        insideCodeBlock = false;
        fenceCharacter = "";
        fenceLength = 0;
      }

      return;
    }

    if (insideCodeBlock) return;

    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);

    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].trim(),
        line: index + 1,
      });
    }
  });

  return headings;
}

/**
 * Extracts headings of a specific level.
 */
export function extractHeadingsByLevel(
  markdown: string,
  level: number
): MarkdownHeading[] {
  if (!Number.isInteger(level) || level < 1 || level > 6) {
    throw new Error("Heading level must be between 1 and 6.");
  }

  return extractMarkdownHeadings(markdown).filter(
    (heading) => heading.level === level
  );
}

/**
 * Extracts Markdown sections based on heading levels.
 */
export function extractMarkdownSections(
  markdown: string,
  headingLevel = 2
): MarkdownSection[] {
  if (
    !Number.isInteger(headingLevel) ||
    headingLevel < 1 ||
    headingLevel > 6
  ) {
    throw new Error("Heading level must be between 1 and 6.");
  }

  const lines = normalizeMarkdown(markdown).split("\n");
  const sections: MarkdownSection[] = [];

  let currentHeading: MarkdownHeading | null = null;
  let currentContent: string[] = [];
  let insideCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  const saveSection = () => {
    const content = currentContent.join("\n").trim();

    if (currentHeading || content) {
      sections.push({
        heading: currentHeading,
        content,
      });
    }
  };

  lines.forEach((line, index) => {
    const fence = line.match(/^\s*(`{3,}|~{3,})/);

    if (fence) {
      const character = fence[1][0];
      const length = fence[1].length;

      if (!insideCodeBlock) {
        insideCodeBlock = true;
        fenceCharacter = character;
        fenceLength = length;
      } else if (
        character === fenceCharacter &&
        length >= fenceLength
      ) {
        insideCodeBlock = false;
        fenceCharacter = "";
        fenceLength = 0;
      }

      currentContent.push(line);
      return;
    }

    const headingMatch = !insideCodeBlock
      ? line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/)
      : null;

    if (headingMatch && headingMatch[1].length === headingLevel) {
      saveSection();

      currentHeading = {
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        line: index + 1,
      };

      currentContent = [line];
      return;
    }

    currentContent.push(line);
  });

  saveSection();

  return sections;
}

/**
 * Extracts fenced code blocks.
 */
export function extractCodeBlocks(markdown: string): string[] {
  const lines = normalizeMarkdown(markdown).split("\n");
  const blocks: string[] = [];

  let currentBlock: string[] = [];
  let insideCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  for (const line of lines) {
    const fence = line.match(/^\s*(`{3,}|~{3,})/);

    if (fence) {
      const character = fence[1][0];
      const length = fence[1].length;

      if (!insideCodeBlock) {
        insideCodeBlock = true;
        fenceCharacter = character;
        fenceLength = length;
        currentBlock = [line];
        continue;
      }

      if (
        character === fenceCharacter &&
        length >= fenceLength
      ) {
        currentBlock.push(line);
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
        insideCodeBlock = false;
        fenceCharacter = "";
        fenceLength = 0;
        continue;
      }
    }

    if (insideCodeBlock) {
      currentBlock.push(line);
    }
  }

  if (insideCodeBlock && currentBlock.length > 0) {
    blocks.push(currentBlock.join("\n"));
  }

  return blocks;
}

/**
 * Extracts inline code snippets.
 */
export function extractInlineCode(markdown: string): string[] {
  const withoutBlocks = markdown.replace(
    /(^|\n)\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:\n\s*\2\s*(?=\n|$)|$)/g,
    "\n"
  );

  return Array.from(
    withoutBlocks.matchAll(/(?<!`)`([^`\n]+)`(?!`)/g),
    (match) => match[1]
  );
}

/**
 * Extracts Markdown links.
 */
export function extractMarkdownLinks(
  markdown: string
): MarkdownLink[] {
  const links: MarkdownLink[] = [];
  const regex = /(?<!!)\[([^\]]+)\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\)/g;

  for (const match of markdown.matchAll(regex)) {
    links.push({
      text: match[1],
      url: match[2].replace(/^<|>$/g, ""),
    });
  }

  return links;
}

/**
 * Extracts Markdown images.
 */
export function extractMarkdownImages(
  markdown: string
): MarkdownImage[] {
  const images: MarkdownImage[] = [];
  const regex = /!\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^"']*["'])?\)/g;

  for (const match of markdown.matchAll(regex)) {
    images.push({
      alt: match[1],
      url: match[2].replace(/^<|>$/g, ""),
    });
  }

  return images;
}

/**
 * Splits a Markdown table row into individual cells.
 */
export function parseMarkdownTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

/**
 * Extracts Markdown tables and their alignment information.
 */
export function extractMarkdownTables(
  markdown: string
): MarkdownTable[] {
  const lines = normalizeMarkdown(markdown).split("\n");
  const tables: MarkdownTable[] = [];

  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].includes("|") || !lines[i + 1].includes("|")) {
      continue;
    }

    const headers = parseMarkdownTableRow(lines[i]);
    const separator = parseMarkdownTableRow(lines[i + 1]);

    if (
      separator.length !== headers.length ||
      !separator.every((cell) => /^:?-{3,}:?$/.test(cell))
    ) {
      continue;
    }

    const alignments = separator.map((cell) => {
      const startsWithColon = cell.startsWith(":");
      const endsWithColon = cell.endsWith(":");

      if (startsWithColon && endsWithColon) return "center";
      if (endsWithColon) return "right";

      return "left";
    });

    const rows: string[][] = [];
    i += 2;

    while (i < lines.length && lines[i].includes("|")) {
      const cells = parseMarkdownTableRow(lines[i]);

      if (cells.length === headers.length) {
        rows.push(cells);
      }

      i++;
    }

    tables.push({
      headers,
      rows,
      alignments,
    });

    i--;
  }

  return tables;
}

/**
 * Extracts unordered list items.
 */
export function extractUnorderedListItems(
  markdown: string
): string[] {
  return normalizeMarkdown(markdown)
    .split("\n")
    .filter((line) => /^\s*[-*+]\s+/.test(line))
    .map((line) => line.replace(/^\s*[-*+]\s+/, "").trim());
}

/**
 * Extracts ordered list items.
 */
export function extractOrderedListItems(
  markdown: string
): string[] {
  return normalizeMarkdown(markdown)
    .split("\n")
    .filter((line) => /^\s*\d+[.)]\s+/.test(line))
    .map((line) => line.replace(/^\s*\d+[.)]\s+/, "").trim());
}

/**
 * Extracts GitHub Flavored Markdown task list items.
 */
export function extractTaskListItems(
  markdown: string
): Array<{ checked: boolean; text: string }> {
  const items: Array<{ checked: boolean; text: string }> = [];

  const regex = /^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/gm;

  for (const match of markdown.matchAll(regex)) {
    items.push({
      checked: match[1].toLowerCase() === "x",
      text: match[2].trim(),
    });
  }

  return items;
}

/**
 * Extracts blockquotes.
 */
export function extractBlockquotes(markdown: string): string[] {
  return normalizeMarkdown(markdown)
    .split("\n")
    .filter((line) => /^\s*>\s?/.test(line))
    .map((line) => line.replace(/^\s*>\s?/, "").trim());
}

/**
 * Checks whether Markdown contains a heading.
 */
export function hasMarkdownHeading(
  markdown: string,
  headingText: string,
  level?: number
): boolean {
  return extractMarkdownHeadings(markdown).some(
    (heading) =>
      heading.text === headingText &&
      (level === undefined || heading.level === level)
  );
}

/**
 * Checks whether Markdown has balanced fenced code blocks.
 */
export function hasBalancedCodeFences(markdown: string): boolean {
  const lines = normalizeMarkdown(markdown).split("\n");

  let insideCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  for (const line of lines) {
    const match = line.match(/^\s*(`{3,}|~{3,})/);

    if (!match) continue;

    const character = match[1][0];
    const length = match[1].length;

    if (!insideCodeBlock) {
      insideCodeBlock = true;
      fenceCharacter = character;
      fenceLength = length;
    } else if (
      character === fenceCharacter &&
      length >= fenceLength
    ) {
      insideCodeBlock = false;
      fenceCharacter = "";
      fenceLength = 0;
    }
  }

  return !insideCodeBlock;
}

/**
 * Calculates Markdown content size in UTF-8 bytes.
 */
export function getMarkdownSize(markdown: string): number {
  return Buffer.byteLength(markdown, "utf-8");
}

/**
 * Compares Markdown content after normalization.
 */
export function areMarkdownEqual(
  first: string,
  second: string
): boolean {
  return normalizeMarkdown(first) === normalizeMarkdown(second);
}

/**
 * Validates required Markdown content.
 */
export function expectMarkdownContent(
  markdown: string,
  expectedContent: string[]
): void {
  for (const content of expectedContent) {
    expect(markdown).toContain(content);
  }
}

/**
 * Validates Markdown headings.
 */
export function expectMarkdownHeadings(
  markdown: string,
  expectedHeadings: string[]
): void {
  const actualHeadings = extractMarkdownHeadings(markdown).map(
    (heading) => heading.text
  );

  expect(actualHeadings).toEqual(expectedHeadings);
}

/**
 * Validates the absence of unwanted values.
 */
export function expectCleanMarkdown(markdown: string): void {
  expect(markdown).not.toMatch(/\bundefined\b/);
  expect(markdown).not.toMatch(/\bnull\b/);
  expect(markdown).not.toMatch(/\r/);
}

/**
 * Validates that Markdown does not contain excessive blank lines.
 */
export function expectNormalizedSpacing(markdown: string): void {
  expect(markdown).not.toMatch(/\n{3,}/);
}
