"use client";

import { useCallback, useState } from "react";

import {
  DEFAULT_FORMATTER_SETTINGS,
  type FormatterSettings,
} from "../components/formatter-settings";

export type FormatterStatus = "idle" | "formatting" | "completed" | "error";

export interface FormatterResult {
  originalContent: string;
  formattedContent: string;
  changed: boolean;
}

export interface UseReadmeFormatterReturn {
  status: FormatterStatus;
  result: FormatterResult | null;
  error: string | null;
  formatMarkdown: (content: string, settings?: FormatterSettings) => string;
  format: (content: string, settings?: FormatterSettings) => void;
  resetFormatter: () => void;
}

const isTableRow = (line: string) => line.trim().startsWith("|") && line.trim().endsWith("|");

const isTableSeparator = (line: string) =>
  isTableRow(line) && /^\|?[\s:|-]+\|?$/.test(line.trim()) && line.includes("-");

const normalizeTableRow = (line: string): string => {
  const cells = line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

  return `| ${cells.join(" | ")} |`;
};

const normalizeHeading = (line: string, style: FormatterSettings["headingStyle"]): string[] => {
  const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);

  if (headingMatch) {
    const level = headingMatch[1].length;
    const text = headingMatch[2].trim();

    if (style === "setext" && level <= 2) {
      return [
        text,
        level === 1 ? "=".repeat(Math.max(text.length, 3)) : "-".repeat(Math.max(text.length, 3)),
      ];
    }

    return [`${"#".repeat(level)} ${text}`];
  }

  return [line];
};

const formatOutsideCodeBlocks = (lines: string[], settings: FormatterSettings): string[] => {
  const output: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (settings.removeTrailingSpaces) {
      line = line.replace(/[ \t]+$/, "");
    }

    // Convert Setext headings to ATX when ATX is selected.
    if (
      settings.normalizeHeadings &&
      settings.headingStyle === "atx" &&
      i + 1 < lines.length &&
      /^[ \t]*(=+|-+)[ \t]*$/.test(lines[i + 1]) &&
      line.trim().length > 0
    ) {
      const level = lines[i + 1].trim().startsWith("=") ? 1 : 2;
      output.push(`${"#".repeat(level)} ${line.trim()}`);
      i++;
      continue;
    }

    // Normalize ATX headings.
    if (settings.normalizeHeadings && /^(#{1,6})\s+/.test(line)) {
      output.push(...normalizeHeading(line, settings.headingStyle));
      continue;
    }

    // Normalize unordered list markers.
    if (settings.normalizeLists) {
      const listMatch = line.match(/^(\s*)([-*+])(\s+)(.+)$/);

      if (listMatch) {
        line = `${listMatch[1]}${settings.bulletStyle} ${listMatch[4]}`;
      }
    }

    // Normalize table rows.
    if (settings.normalizeTables && isTableRow(line) && !isTableSeparator(line)) {
      line = normalizeTableRow(line);
    } else if (settings.normalizeTables && isTableSeparator(line)) {
      line = normalizeTableRow(line).replace(/:?-{1,}:?/g, (cell) => {
        const left = cell.startsWith(":");
        const right = cell.endsWith(":");

        return `${left ? ":" : ""}---${right ? ":" : ""}`;
      });
    }

    output.push(line);
  }

  return output;
};

const normalizeBlankLines = (content: string): string => {
  const lines = content.split("\n");
  const result: string[] = [];
  let codeFence: string | null = null;
  let previousWasBlank = false;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const fence = fenceMatch[1];

      if (!codeFence) {
        codeFence = fence[0];
      } else if (fence[0] === codeFence) {
        codeFence = null;
      }

      result.push(line);
      previousWasBlank = false;
      continue;
    }

    if (codeFence) {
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

  return result.join("\n").replace(/^\n+/, "");
};

export const formatMarkdownContent = (content: string, settings: FormatterSettings): string => {
  if (!content.trim()) {
    return "";
  }

  const inputLines = content.replace(/\r\n/g, "\n").split("\n");

  const output: string[] = [];
  let codeFence: string | null = null;

  let outsideCodeLines: string[] = [];

  const flushOutsideCode = () => {
    if (outsideCodeLines.length > 0) {
      output.push(...formatOutsideCodeBlocks(outsideCodeLines, settings));

      outsideCodeLines = [];
    }
  };

  for (const line of inputLines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const currentFence = fenceMatch[1];

      if (!codeFence) {
        flushOutsideCode();
        codeFence = currentFence[0];
        output.push(line);
        continue;
      }

      if (currentFence[0] === codeFence && currentFence.length >= 3) {
        output.push(line);
        codeFence = null;
        continue;
      }
    }

    if (codeFence) {
      // Keep code block contents unchanged.
      output.push(line);
    } else {
      outsideCodeLines.push(line);
    }
  }

  flushOutsideCode();

  let formatted = output.join("\n");

  if (settings.normalizeBlankLines) {
    formatted = normalizeBlankLines(formatted);
  }

  if (settings.ensureFinalNewline) {
    formatted = formatted.replace(/\n*$/, "\n");
  } else {
    formatted = formatted.replace(/\n+$/, "");
  }

  return formatted;
};

export function useReadmeFormatter(): UseReadmeFormatterReturn {
  const [status, setStatus] = useState<FormatterStatus>("idle");
  const [result, setResult] = useState<FormatterResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formatMarkdown = useCallback(
    (content: string, settings: FormatterSettings = DEFAULT_FORMATTER_SETTINGS): string => {
      return formatMarkdownContent(content, settings);
    },
    []
  );

  const format = useCallback(
    (content: string, settings: FormatterSettings = DEFAULT_FORMATTER_SETTINGS) => {
      setStatus("formatting");
      setError(null);

      try {
        if (!content.trim()) {
          throw new Error("Please provide Markdown content to format.");
        }

        const formattedContent = formatMarkdownContent(content, settings);

        setResult({
          originalContent: content,
          formattedContent,
          changed: content !== formattedContent,
        });

        setStatus("completed");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Something went wrong while formatting Markdown.";

        setError(message);
        setResult(null);
        setStatus("error");
      }
    },
    []
  );

  const resetFormatter = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError(null);
  }, []);

  return {
    status,
    result,
    error,
    formatMarkdown,
    format,
    resetFormatter,
  };
}
