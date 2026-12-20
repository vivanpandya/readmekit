
export type MarkdownListType = "ordered" | "unordered";

export type MarkdownAlignment = "left" | "center" | "right";

export interface MarkdownTableOptions {
  headers: string[];
  rows: unknown[][];
  alignments?: MarkdownAlignment[];
}

export interface MarkdownBadgeOptions {
  label: string;
  message: string;
  color?: string;
  style?: "flat" | "flat-square" | "for-the-badge" | "plastic";
}

export interface MarkdownSection {
  title?: string;
  content: string;
  level?: number;
}

export interface MarkdownLinkOptions {
  text: string;
  url: string;
  title?: string;
}

export interface MarkdownImageOptions {
  alt: string;
  url: string;
  title?: string;
}

export interface MarkdownGeneratorOptions {
  headingStyle?: "atx" | "setext";
  bulletStyle?: "-" | "*" | "+";
  includeFinalNewline?: boolean;
}

const DEFAULT_OPTIONS: Required<MarkdownGeneratorOptions> = {
  headingStyle: "atx",
  bulletStyle: "-",
  includeFinalNewline: true,
};

/**
 * Escape special Markdown characters.
 */
export function escapeMarkdown(text: string): string {
  return text.replace(
    /([\\`*_[\]<>])/g,
    "\\$1"
  );
}

/**
 * Generate a Markdown heading.
 */
export function generateHeading(
  text: string,
  level = 1,
  style: "atx" | "setext" = "atx"
): string {
  const safeLevel = Math.min(6, Math.max(1, Math.floor(level)));
  const content = text.trim();

  if (!content) return "";

  if (style === "setext" && safeLevel <= 2) {
    const underline = safeLevel === 1 ? "=" : "-";

    return `${content}\n${underline.repeat(
      Math.max(content.length, 3)
    )}`;
  }

  return `${"#".repeat(safeLevel)} ${content}`;
}

/**
 * Generate a Markdown paragraph.
 */
export function generateParagraph(text: string): string {
  return text.trim();
}

/**
 * Generate an unordered or ordered Markdown list.
 */
export function generateList(
  items: string[],
  type: MarkdownListType = "unordered",
  bulletStyle: MarkdownGeneratorOptions["bulletStyle"] = "-"
): string {
  return items
    .map((item, index) => {
      const marker =
        type === "ordered"
          ? `${index + 1}.`
          : bulletStyle;

      return `${marker} ${item.trim()}`;
    })
    .join("\n");
}

/**
 * Generate a Markdown checklist.
 */
export function generateChecklist(
  items: Array<{
    text: string;
    checked?: boolean;
  }>
): string {
  return items
    .map(
      (item) =>
        `- [${item.checked ? "x" : " "}] ${item.text.trim()}`
    )
    .join("\n");
}

/**
 * Escape content for Markdown table cells.
 */
function escapeTableCell(value: unknown): string {
  return String(value ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, "<br>")
    .trim();
}

/**
 * Generate a Markdown table.
 */
export function generateTable({
  headers,
  rows,
  alignments = [],
}: MarkdownTableOptions): string {
  if (headers.length === 0) return "";

  const headerRow = `| ${headers
    .map(escapeTableCell)
    .join(" | ")} |`;

  const separatorRow = `| ${headers
    .map((_, index) => {
      const alignment = alignments[index] ?? "left";

      if (alignment === "center") return ":---:";
      if (alignment === "right") return "---:";

      return "---";
    })
    .join(" | ")} |`;

  const bodyRows = rows.map((row) => {
    const normalizedRow = Array.from(
      { length: headers.length },
      (_, index) => row[index] ?? ""
    );

    return `| ${normalizedRow
      .map(escapeTableCell)
      .join(" | ")} |`;
  });

  return [
    headerRow,
    separatorRow,
    ...bodyRows,
  ].join("\n");
}

/**
 * Generate a fenced code block.
 */
export function generateCodeBlock(
  code: string,
  language = ""
): string {
  const longestBacktickRun = Math.max(
    0,
    ...(code.match(/`+/g) ?? []).map((run) => run.length)
  );

  const fence = "`".repeat(
    Math.max(3, longestBacktickRun + 1)
  );

  return `${fence}${language}\n${code}\n${fence}`;
}

/**
 * Generate an inline code snippet.
 */
export function generateInlineCode(code: string): string {
  const longestBacktickRun = Math.max(
    0,
    ...(code.match(/`+/g) ?? []).map((run) => run.length)
  );

  const delimiter = "`".repeat(longestBacktickRun + 1);

  const padding =
    code.startsWith("`") ||
    code.endsWith("`") ||
    (code.startsWith(" ") && code.endsWith(" "))
      ? " "
      : "";

  return `${delimiter}${padding}${code}${padding}${delimiter}`;
}

/**
 * Generate a Markdown link.
 */
export function generateLink({
  text,
  url,
  title,
}: MarkdownLinkOptions): string {
  const safeTitle = title
    ? ` "${title.replace(/"/g, '\\"')}"`
    : "";

  return `[${text}](${url}${safeTitle})`;
}

/**
 * Generate a Markdown image.
 */
export function generateImage({
  alt,
  url,
  title,
}: MarkdownImageOptions): string {
  const safeTitle = title
    ? ` "${title.replace(/"/g, '\\"')}"`
    : "";

  return `![${alt}](${url}${safeTitle})`;
}

/**
 * Generate a GitHub README badge.
 */
export function generateBadge({
  label,
  message,
  color = "blue",
  style = "flat",
}: MarkdownBadgeOptions): string {
  const encodedLabel = encodeURIComponent(label);
  const encodedMessage = encodeURIComponent(message);

  const url =
    `https://img.shields.io/badge/${encodedLabel}-${encodedMessage}-${encodeURIComponent(color)}` +
    `?style=${style}`;

  return generateImage({
    alt: `${label}: ${message}`,
    url,
  });
}

/**
 * Generate a horizontal divider.
 */
export function generateDivider(): string {
  return "---";
}

/**
 * Generate a blockquote.
 */
export function generateBlockquote(text: string): string {
  return text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

/**
 * Generate a Markdown section.
 */
export function generateSection({
  title,
  content,
  level = 2,
}: MarkdownSection): string {
  const parts: string[] = [];

  if (title?.trim()) {
    parts.push(generateHeading(title, level));
  }

  if (content.trim()) {
    parts.push(content.trim());
  }

  return parts.join("\n\n");
}

/**
 * Generate a table of contents from headings.
 */
export function generateTableOfContents(
  headings: string[]
): string {
  return headings
    .map((heading) => {
      const level = Math.min(
        6,
        Math.max(1, heading.match(/^#+/)?.[0].length ?? 2)
      );

      const text = heading.replace(/^#+\s*/, "").trim();

      const slug = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

      return `${"  ".repeat(Math.max(0, level - 2))}- [${text}](#${slug})`;
    })
    .join("\n");
}

/**
 * Generate a complete Markdown document.
 */
export function generateMarkdown(
  sections: string[],
  options: MarkdownGeneratorOptions = {}
): string {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  let markdown = sections
    .map((section) => section.trim())
    .filter(Boolean)
    .join("\n\n");

  markdown = markdown.replace(/\r\n?/g, "\n").trim();

  if (
    settings.headingStyle === "setext" &&
    markdown.length > 0
  ) {
    // Heading formatting is handled by generateHeading().
    markdown = markdown;
  }

  if (settings.includeFinalNewline && markdown.length > 0) {
    markdown += "\n";
  }

  return markdown;
}

/**
 * Generate a complete README from structured sections.
 */
export function generateREADME(
  projectName: string,
  description: string,
  sections: MarkdownSection[]
): string {
  const parts: string[] = [];

  if (projectName.trim()) {
    parts.push(generateHeading(projectName, 1));
  }

  if (description.trim()) {
    parts.push(generateParagraph(description));
  }

  for (const section of sections) {
    const generated = generateSection(section);

    if (generated) {
      parts.push(generated);
    }
  }

  return generateMarkdown(parts);
}

export default generateMarkdown;
