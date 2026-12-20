
export type CSVDelimiter = "," | ";" | "\t" | "|";

export interface CSVParseOptions {
  delimiter?: CSVDelimiter | "auto";
  hasHeader?: boolean;
  skipEmptyLines?: boolean;
  trimValues?: boolean;
}

export interface CSVStringifyOptions {
  delimiter?: CSVDelimiter;
  includeHeader?: boolean;
  lineEnding?: "\n" | "\r\n";
}

export interface CSVParseResult {
  headers: string[];
  rows: string[][];
  records: Record<string, string>[];
  rowCount: number;
  columnCount: number;
  delimiter: CSVDelimiter;
}

const DEFAULT_PARSE_OPTIONS: Required<CSVParseOptions> = {
  delimiter: "auto",
  hasHeader: true,
  skipEmptyLines: true,
  trimValues: true,
};

const DEFAULT_STRINGIFY_OPTIONS: Required<CSVStringifyOptions> = {
  delimiter: ",",
  includeHeader: true,
  lineEnding: "\r\n",
};

/**
 * Detect the most likely delimiter in CSV content.
 */
export function detectCSVDelimiter(
  content: string
): CSVDelimiter {
  const candidates: CSVDelimiter[] = [",", ";", "\t", "|"];

  const firstLine = content
    .replace(/^\uFEFF/, "")
    .split(/\r\n|\n|\r/, 1)[0] ?? "";

  let bestDelimiter: CSVDelimiter = ",";
  let highestCount = -1;

  for (const delimiter of candidates) {
    let count = 0;
    let insideQuotes = false;

    for (let i = 0; i < firstLine.length; i++) {
      const char = firstLine[i];

      if (char === '"') {
        if (insideQuotes && firstLine[i + 1] === '"') {
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === delimiter && !insideQuotes) {
        count++;
      }
    }

    if (count > highestCount) {
      highestCount = count;
      bestDelimiter = delimiter;
    }
  }

  return bestDelimiter;
}

/**
 * Parse CSV content into rows.
 * Supports quoted values, escaped quotes and multiline fields.
 */
export function parseCSV(
  content: string,
  options: CSVParseOptions = {}
): string[][] {
  const settings = {
    ...DEFAULT_PARSE_OPTIONS,
    ...options,
  };

  if (!content) return [];

  const delimiter =
    settings.delimiter === "auto"
      ? detectCSVDelimiter(content)
      : settings.delimiter;

  const input = content.replace(/^\uFEFF/, "");

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let insideQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (char === '"') {
      if (insideQuotes && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (insideQuotes) {
        insideQuotes = false;
      } else if (field.length === 0) {
        insideQuotes = true;
      } else {
        field += char;
      }
    } else if (char === delimiter && !insideQuotes) {
      row.push(
        settings.trimValues ? field.trim() : field
      );
      field = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      row.push(
        settings.trimValues ? field.trim() : field
      );

      if (
        !settings.skipEmptyLines ||
        row.some((value) => value.length > 0)
      ) {
        rows.push(row);
      }

      row = [];
      field = "";

      if (char === "\r" && input[i + 1] === "\n") {
        i++;
      }
    } else {
      field += char;
    }
  }

  if (insideQuotes) {
    throw new Error("Invalid CSV: Unclosed quoted field.");
  }

  if (field.length > 0 || row.length > 0) {
    row.push(
      settings.trimValues ? field.trim() : field
    );

    if (
      !settings.skipEmptyLines ||
      row.some((value) => value.length > 0)
    ) {
      rows.push(row);
    }
  }

  return rows;
}

/**
 * Convert CSV content into structured data.
 */
export function csvToJSON(
  content: string,
  options: CSVParseOptions = {}
): CSVParseResult {
  const settings = {
    ...DEFAULT_PARSE_OPTIONS,
    ...options,
  };

  const delimiter =
    settings.delimiter === "auto"
      ? detectCSVDelimiter(content)
      : settings.delimiter;

  const rows = parseCSV(content, settings);

  if (rows.length === 0) {
    return {
      headers: [],
      rows: [],
      records: [],
      rowCount: 0,
      columnCount: 0,
      delimiter,
    };
  }

  const headers = settings.hasHeader
    ? rows[0].map((header) => header.trim())
    : rows[0].map((_, index) => `column_${index + 1}`);

  const dataRows = settings.hasHeader
    ? rows.slice(1)
    : rows;

  const normalizedRows = dataRows.map((row) =>
    Array.from(
      { length: headers.length },
      (_, index) => row[index] ?? ""
    )
  );

  const records = normalizedRows.map((row) =>
    Object.fromEntries(
      headers.map((header, index) => [
        header,
        row[index],
      ])
    )
  );

  return {
    headers,
    rows: normalizedRows,
    records,
    rowCount: normalizedRows.length,
    columnCount: headers.length,
    delimiter,
  };
}

/**
 * Escape a single CSV field.
 */
function escapeCSVField(
  value: unknown,
  delimiter: CSVDelimiter
): string {
  const text =
    value === null || value === undefined
      ? ""
      : String(value);

  const requiresQuotes =
    text.includes(delimiter) ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r");

  if (!requiresQuotes) {
    return text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

/**
 * Convert rows into CSV content.
 */
export function stringifyCSV(
  headers: string[],
  rows: unknown[][],
  options: CSVStringifyOptions = {}
): string {
  const settings = {
    ...DEFAULT_STRINGIFY_OPTIONS,
    ...options,
  };

  const output: string[] = [];

  if (settings.includeHeader) {
    output.push(
      headers
        .map((value) =>
          escapeCSVField(value, settings.delimiter)
        )
        .join(settings.delimiter)
    );
  }

  for (const row of rows) {
    const normalizedRow = Array.from(
      { length: headers.length },
      (_, index) => row[index] ?? ""
    );

    output.push(
      normalizedRow
        .map((value) =>
          escapeCSVField(value, settings.delimiter)
        )
        .join(settings.delimiter)
    );
  }

  return output.join(settings.lineEnding);
}

/**
 * Convert an array of objects into CSV content.
 */
export function jsonToCSV(
  records: Record<string, unknown>[],
  options: CSVStringifyOptions = {}
): string {
  if (records.length === 0) return "";

  const headers = Array.from(
    new Set(records.flatMap((record) => Object.keys(record)))
  );

  const rows = records.map((record) =>
    headers.map((header) => record[header] ?? "")
  );

  return stringifyCSV(headers, rows, options);
}

/**
 * Convert CSV content directly into a JSON string.
 */
export function convertCSVToJSONString(
  content: string,
  options: CSVParseOptions = {}
): string {
  const result = csvToJSON(content, options);

  return JSON.stringify(result.records, null, 2);
}
