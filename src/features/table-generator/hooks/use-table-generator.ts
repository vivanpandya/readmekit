"use client";

import { useCallback, useMemo, useState } from "react";

import type {
  ColumnAlignment,
  TableData,
  TableGeneratorStatus,
  TableInputFormat,
  UseTableGeneratorReturn,
} from "../types";
import { generateMarkdownTable } from "../components/table-preview";

/* =========================================
   Types
========================================= */

export type {
  ColumnAlignment,
  TableData,
  TableGeneratorStatus,
  TableInputFormat,
  UseTableGeneratorReturn,
} from "../types";

/* =========================================
   CSV / TSV Parser
========================================= */

const parseDelimitedText = (content: string, delimiter: string): string[][] => {
  const rows: string[][] = [];

  let currentRow: string[] = [];
  let currentCell = "";
  let insideQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const character = content[i];
    const nextCharacter = content[i + 1];

    if (character === '"') {
      if (insideQuotes && nextCharacter === '"') {
        currentCell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }

      continue;
    }

    if (character === delimiter && !insideQuotes) {
      currentRow.push(currentCell);
      currentCell = "";
      continue;
    }

    if ((character === "\n" || character === "\r") && !insideQuotes) {
      if (character === "\r" && nextCharacter === "\n") {
        i++;
      }

      currentRow.push(currentCell);

      if (currentRow.some((cell) => cell.trim() !== "")) {
        rows.push(currentRow);
      }

      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += character;
  }

  currentRow.push(currentCell);

  if (currentRow.some((cell) => cell.trim() !== "")) {
    rows.push(currentRow);
  }

  return rows;
};

/* =========================================
   Delimiter Detection
========================================= */

const detectDelimiter = (content: string): { delimiter: string; format: TableInputFormat } => {
  const firstLine = content.split(/\r?\n/)[0] ?? "";

  const tabCount = (firstLine.match(/\t/g) ?? []).length;
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const pipeCount = (firstLine.match(/\|/g) ?? []).length;
  const semicolonCount = (firstLine.match(/;/g) ?? []).length;

  if (tabCount > 0) {
    return { delimiter: "\t", format: "tsv" };
  }

  if (pipeCount >= 2) {
    return { delimiter: "|", format: "pipe" };
  }

  if (commaCount > 0 || semicolonCount > 0) {
    return commaCount >= semicolonCount
      ? { delimiter: ",", format: "csv" }
      : { delimiter: ";", format: "csv" };
  }

  return { delimiter: ",", format: "unknown" };
};

/* =========================================
   HTML Table Parser
========================================= */

const parseHTMLTable = (content: string): string[][] => {
  if (typeof DOMParser === "undefined") {
    throw new Error("HTML table parsing is not available in this environment.");
  }

  const parser = new DOMParser();
  const document = parser.parseFromString(content, "text/html");

  const table = document.querySelector("table");

  if (!table) {
    throw new Error("No HTML table found in the provided content.");
  }

  return Array.from(table.querySelectorAll("tr"))
    .map((row) =>
      Array.from(row.querySelectorAll("th, td")).map((cell) => (cell.textContent ?? "").trim())
    )
    .filter((row) => row.length > 0);
};

/* =========================================
   Markdown Pipe Table Cleanup
========================================= */

const isMarkdownSeparator = (row: string[]): boolean => {
  return row.length > 0 && row.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
};

const cleanPipeRows = (rows: string[][]): string[][] => {
  return rows.map((row) => {
    const cells = row.map((cell) => cell.trim());

    if (cells[0] === "") {
      cells.shift();
    }

    if (cells.at(-1) === "") {
      cells.pop();
    }

    return cells;
  });
};

/* =========================================
   Normalize Table Data
========================================= */

const normalizeTableData = (parsedRows: string[][]): TableData => {
  if (parsedRows.length === 0) {
    throw new Error("No table data found in the provided input.");
  }

  let normalizedRows = parsedRows;

  // Remove Markdown table separator rows.
  normalizedRows = normalizedRows.filter((row) => !isMarkdownSeparator(row));

  if (normalizedRows.length === 0) {
    throw new Error("The provided table does not contain any data.");
  }

  const columnCount = Math.max(...normalizedRows.map((row) => row.length));

  const rectangularRows = normalizedRows.map((row) =>
    Array.from({ length: columnCount }, (_, index) => row[index]?.trim() ?? "")
  );

  const headers = rectangularRows[0];

  const rows = rectangularRows.slice(1);

  return {
    headers,
    rows,
  };
};

/* =========================================
   Main Input Parser
========================================= */

export const parseTableInput = (
  content: string
): {
  data: TableData;
  format: TableInputFormat;
} => {
  const trimmed = content.trim();

  if (!trimmed) {
    throw new Error("Please provide table data first.");
  }

  let parsedRows: string[][];
  let format: TableInputFormat;

  if (/<table[\s>]/i.test(trimmed)) {
    parsedRows = parseHTMLTable(trimmed);
    format = "html";
  } else {
    const detected = detectDelimiter(trimmed);

    format = detected.format;

    parsedRows = parseDelimitedText(trimmed, detected.delimiter);

    if (detected.format === "pipe") {
      parsedRows = cleanPipeRows(parsedRows);
    }

    if (detected.format === "unknown") {
      throw new Error(
        "Unable to detect a table format. Please provide CSV, TSV, pipe-separated or HTML table data."
      );
    }
  }

  return {
    data: normalizeTableData(parsedRows),
    format,
  };
};

/* =========================================
   useTableGenerator Hook
========================================= */

export function useTableGenerator(): UseTableGeneratorReturn {
  const [status, setStatus] = useState<TableGeneratorStatus>("idle");

  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);

  const [alignments, setAlignmentsState] = useState<ColumnAlignment[]>([]);

  const [inputFormat, setInputFormat] = useState<TableInputFormat>("unknown");

  const [error, setError] = useState<string | null>(null);

  const markdown = useMemo(
    () => generateMarkdownTable(headers, rows, alignments),
    [headers, rows, alignments]
  );

  /* Parse Input */
  const parseInput = useCallback((content: string) => {
    setStatus("parsing");
    setError(null);

    try {
      const parsed = parseTableInput(content);

      setHeaders(parsed.data.headers);
      setRows(parsed.data.rows);

      setAlignmentsState(Array.from({ length: parsed.data.headers.length }, () => "left" as const));

      setInputFormat(parsed.format);
      setStatus("completed");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong while parsing table data.";

      setHeaders([]);
      setRows([]);
      setAlignmentsState([]);
      setInputFormat("unknown");
      setError(message);
      setStatus("error");
    }
  }, []);

  /* Alignment */
  const setAlignments = useCallback(
    (nextAlignments: ColumnAlignment[]) => {
      setAlignmentsState(
        Array.from({ length: headers.length }, (_, index) => nextAlignments[index] ?? "left")
      );
    },
    [headers.length]
  );

  /* Update Header */
  const updateHeader = useCallback((index: number, value: string) => {
    setHeaders((previous) =>
      previous.map((header, headerIndex) => (headerIndex === index ? value : header))
    );
  }, []);

  /* Update Cell */
  const updateCell = useCallback((rowIndex: number, columnIndex: number, value: string) => {
    setRows((previous) =>
      previous.map((row, currentRowIndex) =>
        currentRowIndex === rowIndex
          ? row.map((cell, currentColumnIndex) =>
              currentColumnIndex === columnIndex ? value : cell
            )
          : row
      )
    );
  }, []);

  /* Add Row */
  const addRow = useCallback(() => {
    if (headers.length === 0) return;

    setRows((previous) => [...previous, Array.from({ length: headers.length }, () => "")]);
  }, [headers.length]);

  /* Remove Row */
  const removeRow = useCallback((rowIndex: number) => {
    setRows((previous) => previous.filter((_, index) => index !== rowIndex));
  }, []);

  /* Add Column */
  const addColumn = useCallback(() => {
    setHeaders((previous) => [...previous, `Column ${previous.length + 1}`]);

    setRows((previous) => previous.map((row) => [...row, ""]));

    setAlignmentsState((previous) => [...previous, "left"]);
  }, []);

  /* Remove Column */
  const removeColumn = useCallback(
    (columnIndex: number) => {
      if (headers.length <= 1) return;

      setHeaders((previous) => previous.filter((_, index) => index !== columnIndex));

      setRows((previous) => previous.map((row) => row.filter((_, index) => index !== columnIndex)));

      setAlignmentsState((previous) => previous.filter((_, index) => index !== columnIndex));
    },
    [headers.length]
  );

  /* Reset */
  const resetTable = useCallback(() => {
    setStatus("idle");
    setHeaders([]);
    setRows([]);
    setAlignmentsState([]);
    setInputFormat("unknown");
    setError(null);
  }, []);

  return {
    status,
    headers,
    rows,
    alignments,
    inputFormat,
    markdown,
    error,
    parseInput,
    setAlignments,
    updateHeader,
    updateCell,
    addRow,
    removeRow,
    addColumn,
    removeColumn,
    resetTable,
  };
}
