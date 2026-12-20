export type MarkdownHeadingStyle = "atx" | "setext";
export type MarkdownBulletStyle = "-" | "*" | "+";

export interface MarkdownFormatOptions {
  normalizeHeadings?: boolean;
  normalizeLists?: boolean;
  normalizeTables?: boolean;
  normalizeCodeBlocks?: boolean;
  removeTrailingSpaces?: boolean;
  normalizeBlankLines?: boolean;
  ensureFinalNewline?: boolean;
  headingStyle?: MarkdownHeadingStyle;
  bulletStyle?: MarkdownBulletStyle;
}

export interface MarkdownFormatResult {
  markdown: string;
  originalLength: number;
  formattedLength: number;
  originalWordCount: number;
  formattedWordCount: number;
  changes: string[];
}

const DEFAULT_OPTIONS: Required<MarkdownFormatOptions> = {
  normalizeHeadings: true,
  normalizeLists: true,
  normalizeTables: true,
  normalizeCodeBlocks: true,
  removeTrailingSpaces: true,
  normalizeBlankLines: true,
  ensureFinalNewline: true,
  headingStyle: "atx",
  bulletStyle: "-",
};

/**
 * Normalize line endings.
 */
function normalizeLineEndings(markdown: string): string {
  return markdown.replace(/\r\n?/g, "\n");
}

/**
 * Remove trailing spaces from Markdown lines.
 */
function removeTrailingSpaces(markdown: string): string {
  const lines = markdown.split("\n");
  const result: string[] = [];
  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (fenceMatch) {
      const fence = fenceMatch[1];

      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceChar = fence[0];
        fenceLength = fence.length;
      } else if (fence[0] === fenceChar && fence.length >= fenceLength) {
        inCodeBlock = false;
      }

      result.push(line);
      continue;
    }

    // Two trailing spaces encode a Markdown hard line break, so preserve them.
    result.push(inCodeBlock || / {2}$/.test(line) ? line : line.replace(/[ \t]+$/g, ""));
  }

  return result.join("\n");
}

/**
 * Normalize Markdown headings outside code blocks.
 */
function normalizeHeadings(markdown: string, style: MarkdownHeadingStyle): string {
  const lines = markdown.split("\n");
  const result: string[] = [];
  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (fenceMatch) {
      const fence = fenceMatch[1];

      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceChar = fence[0];
        fenceLength = fence.length;
      } else if (fence[0] === fenceChar && fence.length >= fenceLength) {
        inCodeBlock = false;
      }

      result.push(line);
      continue;
    }

    if (inCodeBlock) {
      result.push(line);
      continue;
    }

    const atxMatch = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);

    if (style === "atx" && atxMatch) {
      result.push(`${atxMatch[1]} ${atxMatch[2].trim()}`);
      continue;
    }

    if (style === "setext" && atxMatch && atxMatch[1].length <= 2) {
      const level = atxMatch[1].length;
      result.push(atxMatch[2].trim());
      result.push(level === 1 ? "===" : "---");
      continue;
    }

    result.push(line);
  }

  return result.join("\n");
}

/**
 * Normalize unordered list markers outside code blocks.
 */
function normalizeLists(markdown: string, bulletStyle: MarkdownBulletStyle): string {
  const lines = markdown.split("\n");
  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;

  return lines
    .map((line) => {
      const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

      if (fenceMatch) {
        const fence = fenceMatch[1];

        if (!inCodeBlock) {
          inCodeBlock = true;
          fenceChar = fence[0];
          fenceLength = fence.length;
        } else if (fence[0] === fenceChar && fence.length >= fenceLength) {
          inCodeBlock = false;
        }

        return line;
      }

      if (inCodeBlock) return line;

      return line.replace(/^(\s*)([-*+])(\s+)/, `$1${bulletStyle}$3`);
    })
    .join("\n");
}

/**
 * Normalize Markdown table cell spacing.
 */
function normalizeTables(markdown: string): string {
  const lines = markdown.split("\n");
  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;

  return lines
    .map((line) => {
      const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

      if (fenceMatch) {
        const fence = fenceMatch[1];

        if (!inCodeBlock) {
          inCodeBlock = true;
          fenceChar = fence[0];
          fenceLength = fence.length;
        } else if (fence[0] === fenceChar && fence.length >= fenceLength) {
          inCodeBlock = false;
        }

        return line;
      }

      if (inCodeBlock) return line;

      if (!line.includes("|")) return line;

      const trimmed = line.trim();

      if (!trimmed.startsWith("|")) return line;

      const cells = trimmed
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim());

      return `| ${cells.join(" | ")} |`;
    })
    .join("\n");
}

/**
 * Normalize fenced code block delimiters.
 */
function normalizeCodeBlocks(markdown: string): string {
  const lines = markdown.split("\n");
  const result: string[] = [];

  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;

  for (const line of lines) {
    const match = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);

    if (!match) {
      result.push(line);
      continue;
    }

    const fence = match[1];
    const info = match[2].trim();

    if (!inCodeBlock) {
      inCodeBlock = true;
      fenceChar = fence[0];
      fenceLength = Math.max(3, fence.length);

      result.push(`${fenceChar.repeat(fenceLength)}${info ? ` ${info}` : ""}`);
    } else if (fence[0] === fenceChar && fence.length >= fenceLength && !info) {
      result.push(fenceChar.repeat(fenceLength));
      inCodeBlock = false;
    } else {
      result.push(line);
    }
  }

  return result.join("\n");
}

/**
 * Normalize consecutive blank lines.
 */
function normalizeBlankLines(markdown: string): string {
  const lines = markdown.split("\n");
  const result: string[] = [];
  let inCodeBlock = false;
  let fenceChar = "";
  let fenceLength = 0;
  let previousWasBlank = false;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (fenceMatch) {
      const fence = fenceMatch[1];

      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceChar = fence[0];
        fenceLength = fence.length;
      } else if (fence[0] === fenceChar && fence.length >= fenceLength) {
        inCodeBlock = false;
      }

      result.push(line);
      previousWasBlank = false;
      continue;
    }

    if (inCodeBlock) {
      result.push(line);
      continue;
    }

    if (line.trim()) {
      result.push(line);
      previousWasBlank = false;
    } else if (!previousWasBlank) {
      result.push("");
      previousWasBlank = true;
    }
  }

  return result.join("\n");
}

/**
 * Count words in Markdown content.
 */
function countWords(markdown: string): number {
  const text = markdown.trim();

  return text ? text.split(/\s+/).length : 0;
}

/**
 * Format Markdown using configurable options.
 */
export function formatMarkdown(
  markdown: string,
  options: MarkdownFormatOptions = {}
): MarkdownFormatResult {
  if (typeof markdown !== "string") {
    throw new Error("Markdown content must be a string.");
  }

  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const originalLength = markdown.length;
  const originalWordCount = countWords(markdown);
  const changes: string[] = [];

  let formatted = normalizeLineEndings(markdown);

  if (settings.normalizeCodeBlocks) {
    const next = normalizeCodeBlocks(formatted);

    if (next !== formatted) {
      changes.push("Normalized code blocks");
    }

    formatted = next;
  }

  if (settings.normalizeHeadings) {
    const next = normalizeHeadings(formatted, settings.headingStyle);

    if (next !== formatted) {
      changes.push("Normalized headings");
    }

    formatted = next;
  }

  if (settings.normalizeLists) {
    const next = normalizeLists(formatted, settings.bulletStyle);

    if (next !== formatted) {
      changes.push("Normalized list markers");
    }

    formatted = next;
  }

  if (settings.normalizeTables) {
    const next = normalizeTables(formatted);

    if (next !== formatted) {
      changes.push("Normalized tables");
    }

    formatted = next;
  }

  if (settings.removeTrailingSpaces) {
    const next = removeTrailingSpaces(formatted);

    if (next !== formatted) {
      changes.push("Removed trailing spaces");
    }

    formatted = next;
  }

  if (settings.normalizeBlankLines) {
    const next = normalizeBlankLines(formatted);

    if (next !== formatted) {
      changes.push("Normalized blank lines");
    }

    formatted = next;
  }

  formatted = formatted.trim();

  if (settings.ensureFinalNewline && formatted.length > 0) {
    formatted += "\n";
  }

  return {
    markdown: formatted,
    originalLength,
    formattedLength: formatted.length,
    originalWordCount,
    formattedWordCount: countWords(formatted),
    changes,
  };
}

/**
 * Check whether Markdown content needs formatting.
 */
export function needsFormatting(markdown: string, options: MarkdownFormatOptions = {}): boolean {
  return formatMarkdown(markdown, options).markdown !== markdown;
}

/**
 * Format Markdown using default settings.
 */
export function formatMarkdownDefault(markdown: string): string {
  return formatMarkdown(markdown).markdown;
}

export default formatMarkdown;
