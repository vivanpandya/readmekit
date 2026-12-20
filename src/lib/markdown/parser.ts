
export type MarkdownBlockType =
  | "heading"
  | "paragraph"
  | "code"
  | "blockquote"
  | "list"
  | "table"
  | "thematic-break"
  | "html";

export interface MarkdownHeading {
  type: "heading";
  level: number;
  text: string;
  slug: string;
  line: number;
}

export interface MarkdownParagraph {
  type: "paragraph";
  content: string;
  line: number;
}

export interface MarkdownCodeBlock {
  type: "code";
  language: string;
  code: string;
  line: number;
}

export interface MarkdownList {
  type: "list";
  ordered: boolean;
  items: string[];
  line: number;
}

export interface MarkdownTable {
  type: "table";
  headers: string[];
  alignments: Array<"left" | "center" | "right">;
  rows: string[][];
  line: number;
}

export interface MarkdownBlockquote {
  type: "blockquote";
  content: string;
  line: number;
}

export interface MarkdownThematicBreak {
  type: "thematic-break";
  line: number;
}

export interface MarkdownHTML {
  type: "html";
  content: string;
  line: number;
}

export type ParsedMarkdownBlock =
  | MarkdownHeading
  | MarkdownParagraph
  | MarkdownCodeBlock
  | MarkdownList
  | MarkdownTable
  | MarkdownBlockquote
  | MarkdownThematicBreak
  | MarkdownHTML;

export interface MarkdownLink {
  text: string;
  url: string;
  title?: string;
  line: number;
}

export interface MarkdownImage {
  alt: string;
  url: string;
  title?: string;
  line: number;
}

export interface MarkdownParseResult {
  blocks: ParsedMarkdownBlock[];
  headings: MarkdownHeading[];
  links: MarkdownLink[];
  images: MarkdownImage[];
  wordCount: number;
  characterCount: number;
  lineCount: number;
  codeBlockCount: number;
  tableCount: number;
  listCount: number;
}

interface SourceLine {
  content: string;
  number: number;
}

const HEADING_PATTERN = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const ORDERED_LIST_PATTERN = /^\s{0,3}\d+[.)]\s+/;
const UNORDERED_LIST_PATTERN = /^\s{0,3}[-*+]\s+/;

/**
 * Generate a URL-friendly heading slug.
 */
export function createHeadingSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Count words in Markdown content.
 */
export function getMarkdownWordCount(content: string): number {
  const trimmed = content.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Identify a fenced code block opening or closing line.
 */
function getFence(line: string): {
  character: string;
  length: number;
  info: string;
} | null {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);

  if (!match) return null;

  return {
    character: match[1][0],
    length: match[1].length,
    info: match[2].trim(),
  };
}

/**
 * Check whether a line is a thematic break.
 */
function isThematicBreak(line: string): boolean {
  const trimmed = line.trim();

  return (
    /^(?:\*\s*){3,}$/.test(trimmed) ||
    /^(?:-\s*){3,}$/.test(trimmed) ||
    /^(?:_\s*){3,}$/.test(trimmed)
  );
}

/**
 * Check whether a line is a Markdown table separator.
 */
function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();

  if (!trimmed.includes("|")) return false;

  const cells = trimmed
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|");

  return (
    cells.length > 0 &&
    cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()))
  );
}

/**
 * Split a Markdown table row into cells.
 */
function parseTableRow(line: string): string[] {
  const trimmed = line.trim();

  const value = trimmed
    .replace(/^\|/, "")
    .replace(/\|$/, "");

  const cells: string[] = [];
  let current = "";
  let escaped = false;
  let insideCode = false;

  for (let i = 0; i < value.length; i++) {
    const char = value[i];

    if (char === "\\" && !escaped) {
      current += char;
      escaped = true;
      continue;
    }

    if (char === "`" && !escaped) {
      insideCode = !insideCode;
    }

    if (char === "|" && !escaped && !insideCode) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }

    escaped = false;
  }

  cells.push(current.trim());

  return cells;
}

/**
 * Parse Markdown table alignment.
 */
function parseTableAlignments(
  separator: string
): Array<"left" | "center" | "right"> {
  return parseTableRow(separator).map((cell) => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");

    if (left && right) return "center";
    if (right) return "right";

    return "left";
  });
}

/**
 * Parse a Markdown table.
 */
function parseTable(
  lines: SourceLine[],
  startIndex: number
): { block: MarkdownTable; nextIndex: number } | null {
  if (
    startIndex + 1 >= lines.length ||
    !lines[startIndex].content.includes("|") ||
    !isTableSeparator(lines[startIndex + 1].content)
  ) {
    return null;
  }

  const headers = parseTableRow(lines[startIndex].content);
  const alignments = parseTableAlignments(
    lines[startIndex + 1].content
  );

  const rows: string[][] = [];
  let index = startIndex + 2;

  while (
    index < lines.length &&
    lines[index].content.trim() &&
    lines[index].content.includes("|")
  ) {
    const row = parseTableRow(lines[index].content);

    rows.push(
      Array.from(
        { length: headers.length },
        (_, cellIndex) => row[cellIndex] ?? ""
      )
    );

    index++;
  }

  return {
    block: {
      type: "table",
      headers,
      alignments,
      rows,
      line: lines[startIndex].number,
    },
    nextIndex: index,
  };
}

/**
 * Parse Markdown links outside code blocks.
 */
function extractMarkdownLinks(content: string): MarkdownLink[] {
  const links: MarkdownLink[] = [];
  const lines = content.split("\n");

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  lines.forEach((line, index) => {
    const fence = getFence(line);

    if (fence) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceCharacter = fence.character;
        fenceLength = fence.length;
      } else if (
        fence.character === fenceCharacter &&
        fence.length >= fenceLength
      ) {
        inCodeBlock = false;
      }

      return;
    }

    if (inCodeBlock) return;

    const pattern = /(?<!!)\[([^\]]+)\]\((<[^>]+>|[^)\s]+)(?:\s+"([^"]*)")?\)/g;

    let match: RegExpExecArray | null;

    while ((match = pattern.exec(line)) !== null) {
      links.push({
        text: match[1],
        url: match[2].replace(/^<|>$/g, ""),
        title: match[3],
        line: index + 1,
      });
    }
  });

  return links;
}

/**
 * Extract Markdown images outside code blocks.
 */
function extractMarkdownImages(content: string): MarkdownImage[] {
  const images: MarkdownImage[] = [];
  const lines = content.split("\n");

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  lines.forEach((line, index) => {
    const fence = getFence(line);

    if (fence) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceCharacter = fence.character;
        fenceLength = fence.length;
      } else if (
        fence.character === fenceCharacter &&
        fence.length >= fenceLength
      ) {
        inCodeBlock = false;
      }

      return;
    }

    if (inCodeBlock) return;

    const pattern = /!\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(?:\s+"([^"]*)")?\)/g;

    let match: RegExpExecArray | null;

    while ((match = pattern.exec(line)) !== null) {
      images.push({
        alt: match[1],
        url: match[2].replace(/^<|>$/g, ""),
        title: match[3],
        line: index + 1,
      });
    }
  });

  return images;
}

/**
 * Parse a Markdown list.
 */
function parseList(
  lines: SourceLine[],
  startIndex: number
): { block: MarkdownList; nextIndex: number } | null {
  const firstLine = lines[startIndex].content;
  const ordered = ORDERED_LIST_PATTERN.test(firstLine);

  if (
    !ordered &&
    !UNORDERED_LIST_PATTERN.test(firstLine)
  ) {
    return null;
  }

  const items: string[] = [];
  let index = startIndex;

  const pattern = ordered
    ? /^\s{0,3}\d+[.)]\s+(.*)$/
    : /^\s{0,3}[-*+]\s+(.*)$/;

  while (index < lines.length) {
    const match = lines[index].content.match(pattern);

    if (!match) break;

    items.push(match[1].trim());
    index++;
  }

  return {
    block: {
      type: "list",
      ordered,
      items,
      line: lines[startIndex].number,
    },
    nextIndex: index,
  };
}

/**
 * Parse Markdown content into structured blocks.
 */
export function parseMarkdown(content: string): MarkdownParseResult {
  if (typeof content !== "string") {
    throw new Error("Markdown content must be a string.");
  }

  const normalized = content.replace(/\r\n?/g, "\n");
  const rawLines = normalized.split("\n");

  const lines: SourceLine[] = rawLines.map(
    (line, index) => ({
      content: line,
      number: index + 1,
    })
  );

  const blocks: ParsedMarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.content.trim();

    if (!trimmed) {
      index++;
      continue;
    }

    // Fenced code blocks.
    const fence = getFence(line.content);

    if (fence) {
      const codeLines: string[] = [];
      const language = fence.info.split(/\s+/)[0] ?? "";
      const openingCharacter = fence.character;
      const openingLength = fence.length;

      const startLine = line.number;
      index++;

      while (index < lines.length) {
        const current = lines[index];
        const closingFence = getFence(current.content);

        if (
          closingFence &&
          closingFence.character === openingCharacter &&
          closingFence.length >= openingLength &&
          !closingFence.info
        ) {
          index++;
          break;
        }

        codeLines.push(current.content);
        index++;
      }

      blocks.push({
        type: "code",
        language,
        code: codeLines.join("\n"),
        line: startLine,
      });

      continue;
    }

    // ATX headings.
    const headingMatch = line.content.match(HEADING_PATTERN);

    if (headingMatch) {
      const text = headingMatch[2].trim();

      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text,
        slug: createHeadingSlug(text),
        line: line.number,
      });

      index++;
      continue;
    }

    // Setext headings.
    if (
      index + 1 < lines.length &&
      /^(?:={3,}|-{3,})\s*$/.test(lines[index + 1].content.trim())
    ) {
      const underline = lines[index + 1].content.trim();

      blocks.push({
        type: "heading",
        level: underline.startsWith("=") ? 1 : 2,
        text: trimmed,
        slug: createHeadingSlug(trimmed),
        line: line.number,
      });

      index += 2;
      continue;
    }

    // Horizontal divider.
    if (isThematicBreak(line.content)) {
      blocks.push({
        type: "thematic-break",
        line: line.number,
      });

      index++;
      continue;
    }

    // Markdown table.
    const table = parseTable(lines, index);

    if (table) {
      blocks.push(table.block);
      index = table.nextIndex;
      continue;
    }

    // Markdown lists.
    const list = parseList(lines, index);

    if (list) {
      blocks.push(list.block);
      index = list.nextIndex;
      continue;
    }

    // Blockquotes.
    if (/^\s{0,3}>\s?/.test(line.content)) {
      const quoteLines: string[] = [];
      const startLine = line.number;

      while (
        index < lines.length &&
        /^\s{0,3}>\s?/.test(lines[index].content)
      ) {
        quoteLines.push(
          lines[index].content.replace(/^\s{0,3}>\s?/, "")
        );
        index++;
      }

      blocks.push({
        type: "blockquote",
        content: quoteLines.join("\n"),
        line: startLine,
      });

      continue;
    }

    // HTML blocks.
    if (/^\s{0,3}<\/?[a-z][^>]*>/i.test(line.content)) {
      const htmlLines: string[] = [];
      const startLine = line.number;

      while (
        index < lines.length &&
        lines[index].content.trim()
      ) {
        htmlLines.push(lines[index].content);
        index++;
      }

      blocks.push({
        type: "html",
        content: htmlLines.join("\n"),
        line: startLine,
      });

      continue;
    }

    // Paragraphs.
    const paragraphLines: string[] = [];
    const startLine = line.number;

    while (index < lines.length) {
      const current = lines[index].content;

      if (!current.trim()) break;

      if (
        getFence(current) ||
        HEADING_PATTERN.test(current) ||
        isThematicBreak(current) ||
        parseList(lines, index) ||
        parseTable(lines, index) ||
        /^\s{0,3}>\s?/.test(current)
      ) {
        break;
      }

      paragraphLines.push(current.trim());
      index++;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: "paragraph",
        content: paragraphLines.join("\n"),
        line: startLine,
      });
    } else {
      index++;
    }
  }

  const headings = blocks.filter(
    (block): block is MarkdownHeading =>
      block.type === "heading"
  );

  const links = extractMarkdownLinks(normalized);
  const images = extractMarkdownImages(normalized);

  return {
    blocks,
    headings,
    links,
    images,
    wordCount: getMarkdownWordCount(normalized),
    characterCount: normalized.length,
    lineCount: rawLines.length,
    codeBlockCount: blocks.filter(
      (block) => block.type === "code"
    ).length,
    tableCount: blocks.filter(
      (block) => block.type === "table"
    ).length,
    listCount: blocks.filter(
      (block) => block.type === "list"
    ).length,
  };
}

/**
 * Extract only headings from Markdown.
 */
export function extractHeadings(
  content: string
): MarkdownHeading[] {
  return parseMarkdown(content).headings;
}

/**
 * Extract only links from Markdown.
 */
export function extractLinks(
  content: string
): MarkdownLink[] {
  return extractMarkdownLinks(content);
}

/**
 * Extract only images from Markdown.
 */
export function extractImages(
  content: string
): MarkdownImage[] {
  return extractMarkdownImages(content);
}

/**
 * Check whether a Markdown document contains a heading.
 */
export function hasMarkdownHeading(
  content: string,
  headingText: string
): boolean {
  const normalizedHeading = headingText.trim().toLowerCase();

  return extractHeadings(content).some(
    (heading) =>
      heading.text.toLowerCase() === normalizedHeading
  );
}

export default parseMarkdown;
