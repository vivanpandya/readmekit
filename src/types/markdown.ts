
/**
 * Supported Markdown document types.
 */
export type MarkdownDocumentType =
  | "readme"
  | "documentation"
  | "changelog"
  | "license"
  | "generic";

/**
 * Markdown heading levels.
 */
export type MarkdownHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Markdown list styles.
 */
export type MarkdownListStyle =
  | "ordered"
  | "unordered";

/**
 * Markdown bullet characters.
 */
export type MarkdownBulletStyle = "-" | "*" | "+";

/**
 * Markdown code block information.
 */
export interface MarkdownCodeBlock {
  language: string;
  code: string;
  startLine: number;
  endLine: number;
  meta?: string;
}

/**
 * Markdown heading information.
 */
export interface MarkdownHeading {
  level: MarkdownHeadingLevel;
  text: string;
  slug: string;
  line: number;
}

/**
 * Markdown link information.
 */
export interface MarkdownLink {
  text: string;
  url: string;
  title?: string;
  line?: number;
}

/**
 * Markdown image information.
 */
export interface MarkdownImage {
  alt: string;
  url: string;
  title?: string;
  line?: number;
}

/**
 * Markdown table alignment.
 */
export type MarkdownTableAlignment =
  | "left"
  | "center"
  | "right"
  | null;

/**
 * Markdown table structure.
 */
export interface MarkdownTable {
  headers: string[];
  rows: string[][];
  alignments: MarkdownTableAlignment[];
  line?: number;
}

/**
 * Markdown list item.
 */
export interface MarkdownListItem {
  content: string;
  depth: number;
  checked?: boolean;
  children?: MarkdownListItem[];
}

/**
 * Markdown list structure.
 */
export interface MarkdownList {
  style: MarkdownListStyle;
  items: MarkdownListItem[];
  orderedStart?: number;
  line?: number;
}

/**
 * Markdown block types.
 */
export type MarkdownBlockType =
  | "heading"
  | "paragraph"
  | "code"
  | "blockquote"
  | "list"
  | "table"
  | "image"
  | "link"
  | "thematic-break"
  | "html"
  | "definition"
  | "other";

/**
 * Generic Markdown block.
 */
export interface MarkdownBlock {
  type: MarkdownBlockType;
  content: string;
  startLine: number;
  endLine: number;
  metadata?: Record<string, unknown>;
}

/**
 * Parsed Markdown document.
 */
export interface ParsedMarkdown {
  content: string;
  blocks: MarkdownBlock[];
  headings: MarkdownHeading[];
  links: MarkdownLink[];
  images: MarkdownImage[];
  codeBlocks: MarkdownCodeBlock[];
  tables: MarkdownTable[];
  lists: MarkdownList[];
  wordCount: number;
  characterCount: number;
  lineCount: number;
}

/**
 * Markdown parsing options.
 */
export interface MarkdownParseOptions {
  preserveWhitespace?: boolean;
  extractHeadings?: boolean;
  extractLinks?: boolean;
  extractImages?: boolean;
  extractCodeBlocks?: boolean;
  extractTables?: boolean;
  extractLists?: boolean;
  includeLineNumbers?: boolean;
}

/**
 * Markdown formatting heading style.
 */
export type MarkdownHeadingStyle = "atx" | "setext";

/**
 * Markdown formatting options.
 */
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

/**
 * Markdown formatting result.
 */
export interface MarkdownFormatResult {
  originalContent: string;
  formattedContent: string;
  changes: string[];
  originalSize: number;
  formattedSize: number;
}

/**
 * Markdown splitting method.
 */
export type MarkdownSplitMethod =
  | "heading"
  | "characters"
  | "words"
  | "lines";

/**
 * Markdown splitting options.
 */
export interface MarkdownSplitOptions {
  method: MarkdownSplitMethod;
  headingLevel?: MarkdownHeadingLevel;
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

/**
 * Individual Markdown split result.
 */
export interface MarkdownSplitPart {
  id: string;
  name: string;
  content: string;
  description?: string;
  startLine?: number;
  endLine?: number;
  wordCount: number;
  characterCount: number;
}

/**
 * Complete Markdown splitting result.
 */
export interface MarkdownSplitResult {
  parts: MarkdownSplitPart[];
  totalParts: number;
  originalWordCount: number;
  originalCharacterCount: number;
}

/**
 * Markdown generation options.
 */
export interface MarkdownGenerateOptions {
  title?: string;
  description?: string;
  includeTableOfContents?: boolean;
  includeBadges?: boolean;
  includeInstallation?: boolean;
  includeUsage?: boolean;
  includeLicense?: boolean;
  headingStyle?: MarkdownHeadingStyle;
  finalNewline?: boolean;
}

/**
 * Markdown generation result.
 */
export interface MarkdownGenerateResult {
  content: string;
  fileName: string;
  wordCount: number;
  characterCount: number;
  generatedAt: number;
}

/**
 * Table of contents entry.
 */
export interface MarkdownTOCEntry {
  title: string;
  slug: string;
  level: MarkdownHeadingLevel;
  children?: MarkdownTOCEntry[];
}

/**
 * Table of contents generation options.
 */
export interface MarkdownTOCOptions {
  minLevel?: MarkdownHeadingLevel;
  maxLevel?: MarkdownHeadingLevel;
  ordered?: boolean;
  nested?: boolean;
  includeTitle?: boolean;
  title?: string;
}

/**
 * Markdown plugin type.
 */
export type MarkdownPluginType =
  | "remark"
  | "rehype"
  | "turndown"
  | "custom";

/**
 * Markdown plugin configuration.
 */
export interface MarkdownPlugin {
  name: string;
  type: MarkdownPluginType;
  enabled: boolean;
  description?: string;
  options?: Record<string, unknown>;
}

/**
 * Markdown plugin execution context.
 */
export interface MarkdownPluginContext {
  content: string;
  options?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

/**
 * Markdown plugin result.
 */
export interface MarkdownPluginResult {
  success: boolean;
  content: string;
  pluginName: string;
  error?: string;
}

/**
 * Markdown document statistics.
 */
export interface MarkdownStatistics {
  wordCount: number;
  characterCount: number;
  lineCount: number;
  headingCount: number;
  linkCount: number;
  imageCount: number;
  codeBlockCount: number;
  tableCount: number;
  listCount: number;
}

/**
 * Markdown validation result.
 */
export interface MarkdownValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Markdown file metadata.
 */
export interface MarkdownFileMetadata {
  fileName: string;
  extension: ".md" | ".markdown" | ".mdown";
  size: number;
  lastModified?: number;
  mimeType?: string;
}

/**
 * Default Markdown formatting options.
 */
export const DEFAULT_MARKDOWN_FORMAT_OPTIONS: MarkdownFormatOptions = {
  normalizeHeadings: true,
  normalizeLists: true,
  normalizeTables: true,
  normalizeCodeBlocks: false,
  removeTrailingSpaces: true,
  normalizeBlankLines: true,
  ensureFinalNewline: true,
  headingStyle: "atx",
  bulletStyle: "-",
};

/**
 * Default Markdown parsing options.
 */
export const DEFAULT_MARKDOWN_PARSE_OPTIONS: MarkdownParseOptions = {
  preserveWhitespace: false,
  extractHeadings: true,
  extractLinks: true,
  extractImages: true,
  extractCodeBlocks: true,
  extractTables: true,
  extractLists: true,
  includeLineNumbers: true,
};

/**
 * Default Markdown splitting options.
 */
export const DEFAULT_MARKDOWN_SPLIT_OPTIONS: MarkdownSplitOptions = {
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
 * Default Markdown filename.
 */
export const DEFAULT_MARKDOWN_FILENAME = "README.md";

/**
 * Supported Markdown extensions.
 */
export const SUPPORTED_MARKDOWN_EXTENSIONS = [
  ".md",
  ".markdown",
  ".mdown",
] as const;

/**
 * Check whether a filename is a supported Markdown file.
 */
export function isMarkdownFile(fileName: string): boolean {
  const normalized = fileName.trim().toLowerCase();

  return SUPPORTED_MARKDOWN_EXTENSIONS.some(
    (extension) => normalized.endsWith(extension)
  );
}

/**
 * Count words in Markdown content.
 */
export function getMarkdownWordCount(
  content: string
): number {
  const trimmed = content.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Count characters in Markdown content.
 */
export function getMarkdownCharacterCount(
  content: string
): number {
  return content.length;
}

/**
 * Count lines in Markdown content.
 */
export function getMarkdownLineCount(
  content: string
): number {
  return content ? content.split(/\r?\n/).length : 0;
}
