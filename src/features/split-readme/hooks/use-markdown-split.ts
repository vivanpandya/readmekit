
"use client";

import { useCallback, useState } from "react";

import {
  DEFAULT_SPLIT_SETTINGS,
  type SplitSettings,
  type SplitMethod,
} from "../components/split-settings";

import type { SplitResultItem } from "../components/split-results";

/* =========================================
   Hook Types
========================================= */

export type MarkdownSplitStatus =
  | "idle"
  | "splitting"
  | "completed"
  | "error";

export interface UseMarkdownSplitReturn {
  status: MarkdownSplitStatus;
  results: SplitResultItem[];
  error: string | null;
  splitMarkdown: (
    content: string,
    settings?: SplitSettings
  ) => SplitResultItem[];
  split: (
    content: string,
    settings?: SplitSettings
  ) => void;
  resetSplit: () => void;
}

interface MarkdownBlock {
  content: string;
  protected: boolean;
}

/* =========================================
   Utility Functions
========================================= */

const getHeadingLevel = (line: string): number | null => {
  const match = line.match(/^(#{1,6})\s+.+$/);
  return match ? match[1].length : null;
};

const getMetric = (
  content: string,
  method: SplitMethod
): number => {
  switch (method) {
    case "characters":
      return content.length;

    case "words":
      return content.trim()
        ? content.trim().split(/\s+/).length
        : 0;

    case "lines":
      return content ? content.split("\n").length : 0;

    default:
      return 0;
  }
};

const getLimit = (settings: SplitSettings): number => {
  switch (settings.splitMethod) {
    case "characters":
      return settings.maxCharacters;

    case "words":
      return settings.maxWords;

    case "lines":
      return settings.maxLines;

    default:
      return 0;
  }
};

const sanitizeFileName = (value: string): string => {
  return value
    .trim()
    .replace(/\.md$/i, "")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
};

const getSectionTitle = (content: string): string => {
  const heading = content
    .split("\n")
    .find((line) => /^#{1,6}\s+/.test(line));

  return heading
    ? heading.replace(/^#{1,6}\s+/, "").trim()
    : "";
};

const createFileName = (
  prefix: string,
  index: number,
  content: string,
  addPartNumbers: boolean
): string => {
  const safePrefix = sanitizeFileName(prefix) || "README-part";

  if (addPartNumbers) {
    return `${safePrefix}-${index + 1}.md`;
  }

  const title = sanitizeFileName(getSectionTitle(content));

  return title
    ? `${safePrefix}-${title}.md`
    : `${safePrefix}.md`;
};

/* =========================================
   Heading-Based Splitting
========================================= */

const splitByHeading = (
  content: string,
  settings: SplitSettings
): string[] => {
  const lines = content.split("\n");

  const sections: string[] = [];
  let currentSection: string[] = [];
  let insideCodeBlock = false;
  let codeFenceCharacter: string | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const character = fenceMatch[1][0];

      if (!insideCodeBlock) {
        insideCodeBlock = true;
        codeFenceCharacter = character;
      } else if (character === codeFenceCharacter) {
        insideCodeBlock = false;
        codeFenceCharacter = null;
      }

      currentSection.push(line);
      continue;
    }

    const headingLevel = insideCodeBlock
      ? null
      : getHeadingLevel(line);

    if (
      headingLevel === settings.headingLevel &&
      currentSection.some((item) => item.trim())
    ) {
      sections.push(currentSection.join("\n").trim());

      currentSection = [];
    }

    if (
      headingLevel !== null &&
      !settings.preserveHeadings
    ) {
      continue;
    }

    if (
      headingLevel !== null &&
      !settings.includeHeadingInParts &&
      headingLevel === settings.headingLevel
    ) {
      continue;
    }

    currentSection.push(line);
  }

  if (currentSection.some((line) => line.trim())) {
    sections.push(currentSection.join("\n").trim());
  }

  return sections.filter(Boolean);
};

/* =========================================
   Markdown Block Parser
========================================= */

const createMarkdownBlocks = (
  content: string,
  settings: SplitSettings
): MarkdownBlock[] => {
  const lines = content.split("\n");

  const blocks: MarkdownBlock[] = [];

  let currentBlock: string[] = [];
  let insideCodeBlock = false;
  let codeFenceCharacter: string | null = null;
  let insideTable = false;

  const pushBlock = (protectedBlock = false) => {
    const value = currentBlock.join("\n").trim();

    if (value) {
      blocks.push({
        content: value,
        protected: protectedBlock,
      });
    }

    currentBlock = [];
  };

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      if (!insideCodeBlock) {
        if (settings.preserveCodeBlocks) {
          pushBlock();
        }

        insideCodeBlock = true;
        codeFenceCharacter = fenceMatch[1][0];
        currentBlock.push(line);
        continue;
      }

      currentBlock.push(line);

      if (fenceMatch[1][0] === codeFenceCharacter) {
        insideCodeBlock = false;
        codeFenceCharacter = null;

        if (settings.preserveCodeBlocks) {
          pushBlock(true);
        }
      }

      continue;
    }

    if (insideCodeBlock) {
      currentBlock.push(line);
      continue;
    }

    const trimmed = line.trim();

    const isTableLine =
      trimmed.startsWith("|") &&
      trimmed.endsWith("|");

    if (settings.preserveTables && isTableLine) {
      if (!insideTable) {
        pushBlock();
        insideTable = true;
      }

      currentBlock.push(line);
      continue;
    }

    if (insideTable) {
      pushBlock(true);
      insideTable = false;
    }

    if (!trimmed) {
      pushBlock();
      continue;
    }

    if (
      !settings.preserveHeadings &&
      getHeadingLevel(line) !== null
    ) {
      continue;
    }

    currentBlock.push(line);
  }

  if (currentBlock.length > 0) {
    pushBlock(insideCodeBlock || insideTable);
  }

  return blocks;
};

/* =========================================
   Size-Based Splitting
========================================= */

const splitOversizedBlock = (
  block: MarkdownBlock,
  settings: SplitSettings
): string[] => {
  if (block.protected) {
    return [block.content];
  }

  const lines = block.content.split("\n");
  const chunks: string[] = [];

  let currentChunk = "";

  for (const line of lines) {
    const candidate = currentChunk
      ? `${currentChunk}\n${line}`
      : line;

    if (
      currentChunk &&
      getMetric(candidate, settings.splitMethod) >
        getLimit(settings)
    ) {
      chunks.push(currentChunk);
      currentChunk = line;
    } else {
      currentChunk = candidate;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk);
  }

  return chunks;
};

const splitBySize = (
  content: string,
  settings: SplitSettings
): string[] => {
  const blocks = createMarkdownBlocks(content, settings);

  const chunks: string[] = [];
  let currentChunk = "";

  const limit = getLimit(settings);

  for (const block of blocks) {
    const blockParts = splitOversizedBlock(block, settings);

    for (const part of blockParts) {
      const candidate = currentChunk
        ? `${currentChunk}\n\n${part}`
        : part;

      if (
        currentChunk &&
        getMetric(candidate, settings.splitMethod) > limit
      ) {
        chunks.push(currentChunk);
        currentChunk = part;
      } else {
        currentChunk = candidate;
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk);
  }

  return chunks.filter(Boolean);
};

/* =========================================
   Main Splitting Function
========================================= */

export const splitMarkdownContent = (
  content: string,
  settings: SplitSettings
): SplitResultItem[] => {
  const normalizedContent = content.replace(/\r\n/g, "\n");

  if (!normalizedContent.trim()) {
    throw new Error("Please provide Markdown content to split.");
  }

  let parts: string[];

  if (settings.splitMethod === "heading") {
    parts = splitByHeading(normalizedContent, settings);
  } else {
    parts = splitBySize(normalizedContent, settings);
  }

  if (parts.length === 0) {
    throw new Error(
      "No content could be split using the selected settings."
    );
  }

  const prefix =
    sanitizeFileName(settings.outputFilePrefix) || "README-part";

  return parts.map((part, index) => ({
    id: `split-part-${index + 1}`,
    name: createFileName(
      prefix,
      index,
      part,
      settings.addPartNumbers
    ),
    description: `Part ${index + 1} of ${parts.length}`,
    content: part,
  }));
};

/* =========================================
   useMarkdownSplit Hook
========================================= */

export function useMarkdownSplit(): UseMarkdownSplitReturn {
  const [status, setStatus] =
    useState<MarkdownSplitStatus>("idle");

  const [results, setResults] = useState<SplitResultItem[]>([]);

  const [error, setError] = useState<string | null>(null);

  const splitMarkdown = useCallback(
    (
      content: string,
      settings: SplitSettings = DEFAULT_SPLIT_SETTINGS
    ): SplitResultItem[] => {
      return splitMarkdownContent(content, settings);
    },
    []
  );

  const split = useCallback(
    (
      content: string,
      settings: SplitSettings = DEFAULT_SPLIT_SETTINGS
    ) => {
      setStatus("splitting");
      setError(null);

      try {
        const splitResults = splitMarkdownContent(
          content,
          settings
        );

        setResults(splitResults);
        setStatus("completed");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while splitting your README.";

        setResults([]);
        setError(message);
        setStatus("error");
      }
    },
    []
  );

  const resetSplit = useCallback(() => {
    setStatus("idle");
    setResults([]);
    setError(null);
  }, []);

  return {
    status,
    results,
    error,
    splitMarkdown,
    split,
    resetSplit,
  };
}
