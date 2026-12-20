
export type MarkdownSplitMethod =
  | "heading"
  | "characters"
  | "words"
  | "lines";

export interface MarkdownSplitOptions {
  method?: MarkdownSplitMethod;
  headingLevel?: number;
  maxCharacters?: number;
  maxWords?: number;
  maxLines?: number;
  preserveHeadings?: boolean;
  includeHeadingInParts?: boolean;
  preserveCodeBlocks?: boolean;
  preserveTables?: boolean;
  addPartNumbers?: boolean;
  outputFilePrefix?: string;
}

export interface MarkdownSplitPart {
  id: string;
  name: string;
  content: string;
  description: string;
  index: number;
  wordCount: number;
  characterCount: number;
}

export interface MarkdownSplitResult {
  parts: MarkdownSplitPart[];
  totalParts: number;
  originalCharacters: number;
  originalWords: number;
  method: MarkdownSplitMethod;
}

interface MarkdownBlock {
  content: string;
  type: "normal" | "code" | "table" | "heading";
  headingLevel?: number;
}

/**
 * Default Markdown splitting options.
 */
const DEFAULT_OPTIONS: Required<MarkdownSplitOptions> = {
  method: "heading",
  headingLevel: 2,
  maxCharacters: 5000,
  maxWords: 1000,
  maxLines: 100,
  preserveHeadings: true,
  includeHeadingInParts: true,
  preserveCodeBlocks: true,
  preserveTables: true,
  addPartNumbers: true,
  outputFilePrefix: "README-part",
};

/**
 * Count words in Markdown content.
 */
export function countMarkdownWords(content: string): number {
  const trimmed = content.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Count lines in Markdown content.
 */
export function countMarkdownLines(content: string): number {
  return content ? content.split(/\r\n|\n|\r/).length : 0;
}

/**
 * Identify a Markdown code fence.
 */
function getCodeFence(line: string): {
  character: string;
  length: number;
} | null {
  const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);

  if (!match) return null;

  return {
    character: match[1][0],
    length: match[1].length,
  };
}

/**
 * Identify a Markdown table row.
 */
function isTableRow(line: string): boolean {
  return line.trim().startsWith("|") &&
    line.trim().endsWith("|");
}

/**
 * Split Markdown content into logical blocks.
 * Code fences and tables can be preserved as indivisible blocks.
 */
function createMarkdownBlocks(
  content: string,
  preserveCodeBlocks: boolean,
  preserveTables: boolean
): MarkdownBlock[] {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");

  const blocks: MarkdownBlock[] = [];

  let currentLines: string[] = [];
  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;
  let inTable = false;

  const flushNormal = () => {
    const value = currentLines.join("\n").trim();

    if (value) {
      blocks.push({
        content: value,
        type: "normal",
      });
    }

    currentLines = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = getCodeFence(line);

    if (preserveCodeBlocks && fence) {
      if (!inCodeBlock) {
        flushNormal();

        inCodeBlock = true;
        fenceCharacter = fence.character;
        fenceLength = fence.length;

        currentLines.push(line);
        continue;
      }

      currentLines.push(line);

      if (
        fence.character === fenceCharacter &&
        fence.length >= fenceLength
      ) {
        blocks.push({
          content: currentLines.join("\n"),
          type: "code",
        });

        currentLines = [];
        inCodeBlock = false;
      }

      continue;
    }

    if (inCodeBlock) {
      currentLines.push(line);
      continue;
    }

    if (preserveTables && isTableRow(line)) {
      if (!inTable) {
        flushNormal();
        inTable = true;
      }

      currentLines.push(line);
      continue;
    }

    if (inTable) {
      blocks.push({
        content: currentLines.join("\n"),
        type: "table",
      });

      currentLines = [];
      inTable = false;
    }

    if (!line.trim()) {
      flushNormal();
      continue;
    }

    currentLines.push(line);
  }

  if (inTable) {
    blocks.push({
      content: currentLines.join("\n"),
      type: "table",
    });
  } else if (currentLines.length > 0) {
    blocks.push({
      content: currentLines.join("\n"),
      type: inCodeBlock ? "code" : "normal",
    });
  }

  return blocks;
}

/**
 * Create heading-based Markdown sections.
 */
function splitByHeading(
  content: string,
  headingLevel: number,
  includeHeading: boolean
): string[] {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");

  const sections: string[] = [];
  let currentSection: string[] = [];

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  const flush = () => {
    const section = currentSection.join("\n").trim();

    if (section) sections.push(section);

    currentSection = [];
  };

  for (const line of lines) {
    const fence = getCodeFence(line);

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

      currentSection.push(line);
      continue;
    }

    if (inCodeBlock) {
      currentSection.push(line);
      continue;
    }

    const heading = line.match(/^\s{0,3}(#{1,6})\s+/);

    if (heading && heading[1].length <= headingLevel) {
      flush();

      if (includeHeading) {
        currentSection.push(line);
      }

      continue;
    }

    currentSection.push(line);
  }

  flush();

  return sections;
}

/**
 * Split Markdown into chunks using logical blocks.
 */
function splitBySize(
  content: string,
  method: Exclude<MarkdownSplitMethod, "heading">,
  limit: number,
  preserveCodeBlocks: boolean,
  preserveTables: boolean
): string[] {
  const blocks = createMarkdownBlocks(
    content,
    preserveCodeBlocks,
    preserveTables
  );

  const parts: string[] = [];
  let currentPart = "";

  const getSize = (text: string): number => {
    if (method === "characters") return text.length;
    if (method === "words") return countMarkdownWords(text);

    return countMarkdownLines(text);
  };

  const appendBlock = (block: MarkdownBlock) => {
    if (!currentPart) {
      currentPart = block.content;
    } else {
      currentPart += `\n\n${block.content}`;
    }
  };

  for (const block of blocks) {
    const candidate = currentPart
      ? `${currentPart}\n\n${block.content}`
      : block.content;

    if (currentPart && getSize(candidate) > limit) {
      parts.push(currentPart);
      currentPart = block.content;
    } else {
      appendBlock(block);
    }

    // Oversized indivisible blocks remain intact.
    if (getSize(currentPart) > limit) {
      parts.push(currentPart);
      currentPart = "";
    }
  }

  if (currentPart.trim()) {
    parts.push(currentPart);
  }

  return parts;
}

/**
 * Generate a safe output filename.
 */
function createPartFileName(
  prefix: string,
  index: number,
  addPartNumbers: boolean
): string {
  const safePrefix = prefix
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, "-") || "README-part";

  return addPartNumbers
    ? `${safePrefix}-${index}.md`
    : `${safePrefix}.md`;
}

/**
 * Create metadata for each Markdown part.
 */
function createSplitParts(
  contents: string[],
  options: Required<MarkdownSplitOptions>
): MarkdownSplitPart[] {
  return contents.map((content, index) => {
    const partNumber = index + 1;

    return {
      id: `part-${partNumber}`,
      name: createPartFileName(
        options.outputFilePrefix,
        partNumber,
        options.addPartNumbers
      ),
      content,
      description: `Part ${partNumber} of ${contents.length}`,
      index: partNumber,
      wordCount: countMarkdownWords(content),
      characterCount: content.length,
    };
  });
}

/**
 * Split Markdown content using the selected method.
 */
export function splitMarkdown(
  content: string,
  options: MarkdownSplitOptions = {}
): MarkdownSplitResult {
  if (typeof content !== "string") {
    throw new Error("Markdown content must be a string.");
  }

  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (
    !Number.isInteger(settings.headingLevel) ||
    settings.headingLevel < 1 ||
    settings.headingLevel > 6
  ) {
    throw new Error("Heading level must be between 1 and 6.");
  }

  const limit =
    settings.method === "characters"
      ? settings.maxCharacters
      : settings.method === "words"
        ? settings.maxWords
        : settings.maxLines;

  if (
    settings.method !== "heading" &&
    (!Number.isInteger(limit) || limit <= 0)
  ) {
    throw new Error("Split limit must be a positive integer.");
  }

  const normalizedContent = content
    .replace(/\r\n?/g, "\n")
    .trim();

  let contents: string[];

  if (!normalizedContent) {
    contents = [];
  } else if (settings.method === "heading") {
    contents = splitByHeading(
      normalizedContent,
      settings.headingLevel,
      settings.includeHeadingInParts
    );
  } else {
    contents = splitBySize(
      normalizedContent,
      settings.method,
      limit,
      settings.preserveCodeBlocks,
      settings.preserveTables
    );
  }

  const parts = createSplitParts(contents, settings);

  return {
    parts,
    totalParts: parts.length,
    originalCharacters: content.length,
    originalWords: countMarkdownWords(content),
    method: settings.method,
  };
}

/**
 * Split Markdown by heading level 2.
 */
export function splitMarkdownByHeadings(
  content: string,
  headingLevel = 2
): string[] {
  return splitByHeading(content, headingLevel, true);
}

/**
 * Split Markdown by a maximum character count.
 */
export function splitMarkdownByCharacters(
  content: string,
  maxCharacters = 5000
): string[] {
  return splitBySize(
    content,
    "characters",
    maxCharacters,
    true,
    true
  );
}

/**
 * Split Markdown by a maximum word count.
 */
export function splitMarkdownByWords(
  content: string,
  maxWords = 1000
): string[] {
  return splitBySize(
    content,
    "words",
    maxWords,
    true,
    true
  );
}

/**
 * Split Markdown by a maximum line count.
 */
export function splitMarkdownByLines(
  content: string,
  maxLines = 100
): string[] {
  return splitBySize(
    content,
    "lines",
    maxLines,
    true,
    true
  );
}

export default splitMarkdown;
