
import type {
  ParsedMarkdownBlock,
  MarkdownHeading,
  MarkdownParagraph,
  MarkdownCodeBlock,
  MarkdownList,
  MarkdownTable,
  MarkdownBlockquote,
  MarkdownHTML,
} from "./parser";

export interface MarkdownSerializeOptions {
  headingStyle?: "atx" | "setext";
  bulletStyle?: "-" | "*" | "+";
  codeBlockStyle?: "fenced" | "indented";
  preserveTrailingNewline?: boolean;
  blankLinesBetweenBlocks?: number;
}

export interface MarkdownSerializeResult {
  markdown: string;
  blockCount: number;
  characterCount: number;
  wordCount: number;
}

const DEFAULT_OPTIONS: Required<MarkdownSerializeOptions> = {
  headingStyle: "atx",
  bulletStyle: "-",
  codeBlockStyle: "fenced",
  preserveTrailingNewline: true,
  blankLinesBetweenBlocks: 2,
};

/**
 * Count words in serialized Markdown.
 */
function countWords(content: string): number {
  const trimmed = content.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Serialize a Markdown heading.
 */
export function serializeHeading(
  heading: MarkdownHeading,
  style: "atx" | "setext" = "atx"
): string {
  const level = Math.min(
    6,
    Math.max(1, Math.floor(heading.level))
  );

  const text = heading.text.trim();

  if (!text) return "";

  if (style === "setext" && level <= 2) {
    const underline = level === 1 ? "=" : "-";

    return `${text}\n${underline.repeat(
      Math.max(text.length, 3)
    )}`;
  }

  return `${"#".repeat(level)} ${text}`;
}

/**
 * Serialize a paragraph.
 */
export function serializeParagraph(
  paragraph: MarkdownParagraph
): string {
  return paragraph.content.trim();
}

/**
 * Serialize a fenced or indented code block.
 */
export function serializeCodeBlock(
  block: MarkdownCodeBlock,
  style: "fenced" | "indented" = "fenced"
): string {
  if (style === "indented") {
    return block.code
      .split("\n")
      .map((line) => `    ${line}`)
      .join("\n");
  }

  const longestBacktickRun = Math.max(
    0,
    ...(block.code.match(/`+/g) ?? []).map(
      (run) => run.length
    )
  );

  const fence = "`".repeat(
    Math.max(3, longestBacktickRun + 1)
  );

  const language = block.language.trim();

  return `${fence}${language}\n${block.code}\n${fence}`;
}

/**
 * Serialize a Markdown list.
 */
export function serializeList(
  list: MarkdownList,
  bulletStyle: "-" | "*" | "+" = "-"
): string {
  return list.items
    .map((item, index) => {
      const marker = list.ordered
        ? `${index + 1}.`
        : bulletStyle;

      return `${marker} ${item.trim()}`;
    })
    .join("\n");
}

/**
 * Escape Markdown table cell content.
 */
function escapeTableCell(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, "<br>")
    .trim();
}

/**
 * Serialize a Markdown table.
 */
export function serializeTable(
  table: MarkdownTable
): string {
  if (table.headers.length === 0) return "";

  const header = `| ${table.headers
    .map(escapeTableCell)
    .join(" | ")} |`;

  const separator = `| ${table.headers
    .map((_, index) => {
      const alignment = table.alignments[index] ?? "left";

      if (alignment === "center") return ":---:";
      if (alignment === "right") return "---:";

      return "---";
    })
    .join(" | ")} |`;

  const rows = table.rows.map((row) => {
    const normalizedRow = Array.from(
      { length: table.headers.length },
      (_, index) => row[index] ?? ""
    );

    return `| ${normalizedRow
      .map(escapeTableCell)
      .join(" | ")} |`;
  });

  return [header, separator, ...rows].join("\n");
}

/**
 * Serialize a blockquote.
 */
export function serializeBlockquote(
  blockquote: MarkdownBlockquote
): string {
  return blockquote.content
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

/**
 * Serialize a thematic break.
 */

export function serializeThematicBreak(): string {
  return "---";
}

/**
 * Serialize an HTML block.
 */
export function serializeHTML(
  block: MarkdownHTML
): string {
  return block.content.trim();
}

/**
 * Serialize an individual Markdown block.
 */
export function serializeBlock(
  block: ParsedMarkdownBlock,
  options: MarkdownSerializeOptions = {}
): string {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  switch (block.type) {
    case "heading":
      return serializeHeading(
        block,
        settings.headingStyle
      );

    case "paragraph":
      return serializeParagraph(block);

    case "code":
      return serializeCodeBlock(
        block,
        settings.codeBlockStyle
      );

    case "list":
      return serializeList(
        block,
        settings.bulletStyle
      );

    case "table":
      return serializeTable(block);

    case "blockquote":
      return serializeBlockquote(block);

    case "thematic-break":
      return serializeThematicBreak();

    case "html":
      return serializeHTML(block);

    default: {
      const exhaustiveCheck: never = block;
      return exhaustiveCheck;
    }
  }
}

/**
 * Serialize multiple Markdown blocks into one document.
 */
export function serializeMarkdown(
  blocks: ParsedMarkdownBlock[],
  options: MarkdownSerializeOptions = {}
): MarkdownSerializeResult {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (
    !Number.isInteger(settings.blankLinesBetweenBlocks) ||
    settings.blankLinesBetweenBlocks < 0
  ) {
    throw new Error(
      "Blank lines between blocks must be a non-negative integer."
    );
  }

  const separator = "\n".repeat(
    settings.blankLinesBetweenBlocks + 1
  );

  const serializedBlocks = blocks
    .map((block) => serializeBlock(block, settings))
    .filter((block) => block.length > 0);

  let markdown = serializedBlocks.join(separator);

  if (settings.preserveTrailingNewline && markdown.length > 0) {
    markdown = `${markdown.replace(/\n+$/, "")}\n`;
  }

  if (!settings.preserveTrailingNewline) {
    markdown = markdown.replace(/\n+$/, "");
  }

  return {
    markdown,
    blockCount: serializedBlocks.length,
    characterCount: markdown.length,
    wordCount: countWords(markdown),
  };
}

/**
 * Serialize blocks directly into a Markdown string.
 */
export function blocksToMarkdown(
  blocks: ParsedMarkdownBlock[],
  options: MarkdownSerializeOptions = {}
): string {
  return serializeMarkdown(blocks, options).markdown;
}

export default serializeMarkdown;
