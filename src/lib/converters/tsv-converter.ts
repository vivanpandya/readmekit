
export interface TSVParseOptions {
  hasHeader?: boolean;
  skipEmptyLines?: boolean;
  trimValues?: boolean;
}

export interface TSVStringifyOptions {
  includeHeader?: boolean;
  lineEnding?: "\n" | "\r\n";
}

export interface TSVParseResult {
  headers: string[];
  rows: string[][];
  records: Record<string, string>[];
  rowCount: number;
  columnCount: number;
}

const DEFAULT_PARSE_OPTIONS: Required<TSVParseOptions> = {
  hasHeader: true,
  skipEmptyLines: true,
  trimValues: true,
};

const DEFAULT_STRINGIFY_OPTIONS: Required<TSVStringifyOptions> = {
  includeHeader: true,
  lineEnding: "\r\n",
};

/**
 * Parse TSV content into a two-dimensional array.
 * Supports quoted values, escaped quotes and multiline fields.
 */
export function parseTSV(
  content: string,
  options: TSVParseOptions = {}
): string[][] {
  const settings = {
    ...DEFAULT_PARSE_OPTIONS,
    ...options,
  };

  if (!content) return [];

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
    } else if (char === "\t" && !insideQuotes) {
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
    throw new Error("Invalid TSV: Unclosed quoted field.");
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
 * Convert TSV content into structured records.
 */
export function tsvToJSON(
  content: string,
  options: TSVParseOptions = {}
): TSVParseResult {
  const settings = {
    ...DEFAULT_PARSE_OPTIONS,
    ...options,
  };

  const rows = parseTSV(content, settings);

  if (rows.length === 0) {
    return {
      headers: [],
      rows: [],
      records: [],
      rowCount: 0,
      columnCount: 0,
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
  };
}

/**
 * Escape a TSV field.
 */
function escapeTSVField(value: unknown): string {
  const text =
    value === null || value === undefined
      ? ""
      : String(value);

  const requiresQuotes =
    text.includes("\t") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r");

  if (!requiresQuotes) return text;

  return `"${text.replace(/"/g, '""')}"`;
}

/**
 * Convert rows into TSV content.
 */
export function stringifyTSV(
  headers: string[],
  rows: unknown[][],
  options: TSVStringifyOptions = {}
): string {
  const settings = {
    ...DEFAULT_STRINGIFY_OPTIONS,
    ...options,
  };

  const output: string[] = [];

  if (settings.includeHeader) {
    output.push(headers.map(escapeTSVField).join("\t"));
  }

  for (const row of rows) {
    const normalizedRow = Array.from(
      { length: headers.length },
      (_, index) => row[index] ?? ""
    );

    output.push(
      normalizedRow.map(escapeTSVField).join("\t")
    );
  }

  return output.join(settings.lineEnding);
}

/**
 * Convert an array of objects into TSV content.
 */
export function jsonToTSV(
  records: Record<string, unknown>[],
  options: TSVStringifyOptions = {}
): string {
  if (records.length === 0) return "";

  const headers = Array.from(
    new Set(records.flatMap((record) => Object.keys(record)))
  );

  const rows = records.map((record) =>
    headers.map((header) => record[header] ?? "")
  );

  return stringifyTSV(headers, rows, options);
}

/**
 * Convert TSV content directly into a JSON string.
 */
export function convertTSVToJSONString(
  content: string,
  options: TSVParseOptions = {}
): string {
  const result = tsvToJSON(content, options);

  return JSON.stringify(result.records, null, 2);
}

/**
 * Validate TSV content.
 */
export function validateTSV(content: string): {
  valid: boolean;
  error: string | null;
} {
  if (!content.trim()) {
    return {
      valid: false,
      error: "TSV content cannot be empty.",
    };
  }

  try {
    parseTSV(content);

    return {
      valid: true,
      error: null,
    };
  } catch (error) {
    return {
      valid: false,
      error:
        error instanceof Error
          ? error.message
          : "Invalid TSV content.",
    };
  }
}