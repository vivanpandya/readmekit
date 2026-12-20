
export type TOCHeadingStyle = "atx" | "setext";

export interface TOCGeneratorOptions {
  minLevel?: number;
  maxLevel?: number;
  includeTitle?: boolean;
  title?: string;
  bulletStyle?: "-" | "*" | "+";
  indentSize?: number;
  preserveExistingTOC?: boolean;
}

export interface TOCHeading {
  text: string;
  level: number;
  slug: string;
  line: number;
}

export interface TOCGeneratorResult {
  markdown: string;
  headings: TOCHeading[];
  headingCount: number;
}

const DEFAULT_OPTIONS: Required<TOCGeneratorOptions> = {
  minLevel: 2,
  maxLevel: 4,
  includeTitle: true,
  title: "Table of Contents",
  bulletStyle: "-",
  indentSize: 2,
  preserveExistingTOC: false,
};

/**
 * Remove inline Markdown formatting from heading text.
 */
function cleanHeadingText(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
    .trim();
}

/**
 * Generate a GitHub-compatible heading slug.
 */
export function generateTOCSlug(text: string): string {
  return cleanHeadingText(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_\-\s]/gu, "")
    .replace(/\s/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Generate unique slugs for duplicate headings.
 */
function generateUniqueSlugs(
  headings: TOCHeading[]
): TOCHeading[] {
  const slugCounts = new Map<string, number>();

  return headings.map((heading) => {
    const baseSlug = heading.slug;
    const count = slugCounts.get(baseSlug) ?? 0;

    slugCounts.set(baseSlug, count + 1);

    return {
      ...heading,
      slug: count === 0
        ? baseSlug
        : `${baseSlug}-${count}`,
    };
  });
}

/**
 * Identify fenced code block boundaries.
 */
function getFence(line: string): {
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
 * Extract headings from Markdown content.
 * Ignores headings inside fenced code blocks.
 */
export function extractTOCHeadings(
  markdown: string
): TOCHeading[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");

  const headings: TOCHeading[] = [];

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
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

      continue;
    }

    if (inCodeBlock) continue;

    const atxMatch = line.match(
      /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/
    );

    if (atxMatch) {
      const text = cleanHeadingText(atxMatch[2]);

      headings.push({
        text,
        level: atxMatch[1].length,
        slug: generateTOCSlug(text),
        line: index + 1,
      });

      continue;
    }

    // Detect Setext headings.
    if (
      index + 1 < lines.length &&
      /^\s{0,3}(=+|-+)\s*$/.test(lines[index + 1])
    ) {
      const underline = lines[index + 1].trim();

      if (line.trim()) {
        const text = cleanHeadingText(line.trim());

        headings.push({
          text,
          level: underline.startsWith("=") ? 1 : 2,
          slug: generateTOCSlug(text),
          line: index + 1,
        });

        index++;
      }
    }
  }

  return generateUniqueSlugs(headings);
}

/**
 * Filter headings by selected heading levels.
 */
export function filterTOCHeadings(
  headings: TOCHeading[],
  minLevel = 2,
  maxLevel = 4
): TOCHeading[] {
  return headings.filter(
    (heading) =>
      heading.level >= minLevel &&
      heading.level <= maxLevel
  );
}

/**
 * Generate nested Markdown Table of Contents.
 */
export function generateTOC(
  markdown: string,
  options: TOCGeneratorOptions = {}
): TOCGeneratorResult {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (
    !Number.isInteger(settings.minLevel) ||
    !Number.isInteger(settings.maxLevel) ||
    settings.minLevel < 1 ||
    settings.maxLevel > 6 ||
    settings.minLevel > settings.maxLevel
  ) {
    throw new Error("Invalid heading level range.");
  }

  if (
    !Number.isInteger(settings.indentSize) ||
    settings.indentSize < 0
  ) {
    throw new Error("Indent size must be a non-negative integer.");
  }

  const allHeadings = extractTOCHeadings(markdown);

  const headings = filterTOCHeadings(
    allHeadings,
    settings.minLevel,
    settings.maxLevel
  );

  const lines: string[] = [];

  if (settings.includeTitle && settings.title.trim()) {
    lines.push(`## ${settings.title.trim()}`, "");
  }

  for (const heading of headings) {
    const indentation = " ".repeat(
      Math.max(0, heading.level - settings.minLevel) *
        settings.indentSize
    );

    lines.push(
      `${indentation}${settings.bulletStyle} [${heading.text}](#${heading.slug})`
    );
  }

  return {
    markdown: lines.join("\n"),
    headings,
    headingCount: headings.length,
  };
}

/**
 * Generate a TOC directly from a list of headings.
 */
export function generateTOCFromHeadings(
  headings: TOCHeading[],
  options: TOCGeneratorOptions = {}
): TOCGeneratorResult {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const filteredHeadings = filterTOCHeadings(
    generateUniqueSlugs(headings),
    settings.minLevel,
    settings.maxLevel
  );

  const lines: string[] = [];

  if (settings.includeTitle && settings.title.trim()) {
    lines.push(`## ${settings.title.trim()}`, "");
  }

  for (const heading of filteredHeadings) {
    const indentation = " ".repeat(
      Math.max(0, heading.level - settings.minLevel) *
        settings.indentSize
    );

    lines.push(
      `${indentation}${settings.bulletStyle} [${heading.text}](#${heading.slug})`
    );
  }

  return {
    markdown: lines.join("\n"),
    headings: filteredHeadings,
    headingCount: filteredHeadings.length,
  };
}

/**
 * Insert a generated TOC after the first document heading.
 */
export function insertTOC(
  markdown: string,
  options: TOCGeneratorOptions = {}
): string {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const result = generateTOC(markdown, settings);

  if (!result.markdown) return markdown;

  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;
  let headingEndIndex = -1;

  for (let index = 0; index < lines.length; index++) {
    const fence = getFence(lines[index]);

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

      continue;
    }

    if (inCodeBlock) continue;

    if (/^\s{0,3}#{1}\s+/.test(lines[index])) {
      headingEndIndex = index + 1;
      break;
    }

    if (
      index + 1 < lines.length &&
      /^=+\s*$/.test(lines[index + 1]) &&
      lines[index].trim()
    ) {
      headingEndIndex = index + 2;
      break;
    }
  }

  if (headingEndIndex === -1) {
    return `${result.markdown}\n\n${markdown}`.trim();
  }

  const before = lines.slice(0, headingEndIndex).join("\n");
  const after = lines.slice(headingEndIndex).join("\n");

  return [
    before.trimEnd(),
    "",
    result.markdown,
    "",
    after.trimStart(),
  ]
    .filter((part) => part.length > 0)
    .join("\n\n")
    .trim() + "\n";
}

/**
 * Check whether a Markdown document has headings for a TOC.
 */
export function hasTOCHeadings(
  markdown: string,
  options: TOCGeneratorOptions = {}
): boolean {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  return filterTOCHeadings(
    extractTOCHeadings(markdown),
    settings.minLevel,
    settings.maxLevel
  ).length > 0;
}

export default generateTOC;
