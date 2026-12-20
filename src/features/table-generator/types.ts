
/* =========================================
   Column Alignment Types
========================================= */

export type ColumnAlignment = "left" | "center" | "right";

/* =========================================
   Input Format Types
========================================= */

export type TableInputFormat =
  | "csv"
  | "tsv"
  | "pipe"
  | "html"
  | "unknown";

/* =========================================
   Generator Status
========================================= */

export type TableGeneratorStatus =
  | "idle"
  | "parsing"
  | "completed"
  | "error";

/* =========================================
   Table Data Types
========================================= */

export interface TableData {
  headers: string[];
  rows: string[][];
}

/* =========================================
   Component Props
========================================= */

export interface AlignmentControlsProps {
  columnCount: number;
  alignments: ColumnAlignment[];
  onChange: (alignments: ColumnAlignment[]) => void;
  disabled?: boolean;
  className?: string;
}

export interface TableInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  onLoadSample?: () => void;
  disabled?: boolean;
  className?: string;
  maxFileSizeMB?: number;
}

export interface TablePreviewProps {
  headers: string[];
  rows: string[][];
  alignments: ColumnAlignment[];
  fileName?: string;
  className?: string;
}

/* =========================================
   Hook Return Type
========================================= */

export interface UseTableGeneratorReturn {
  status: TableGeneratorStatus;
  headers: string[];
  rows: string[][];
  alignments: ColumnAlignment[];
  inputFormat: TableInputFormat;
  markdown: string;
  error: string | null;

  parseInput: (content: string) => void;

  setAlignments: (alignments: ColumnAlignment[]) => void;

  updateHeader: (index: number, value: string) => void;

  updateCell: (
    rowIndex: number,
    columnIndex: number,
    value: string
  ) => void;

  addRow: () => void;
  removeRow: (rowIndex: number) => void;

  addColumn: () => void;
  removeColumn: (columnIndex: number) => void;

  resetTable: () => void;
}

/* =========================================
   Default Configuration
========================================= */

export const DEFAULT_COLUMN_ALIGNMENT: ColumnAlignment = "left";

export const DEFAULT_TABLE_FILENAME = "table.md";

export const TABLE_MAX_FILE_SIZE_MB = 20;

export const TABLE_MIN_COLUMNS = 1;

export const TABLE_DEFAULT_HEADERS = ["Column 1", "Column 2", "Column 3"];

/* =========================================
   Sample Table Data
========================================= */

export const DEFAULT_TABLE_DATA: TableData = {
  headers: ["Name", "Role", "Location"],
  rows: [
    ["Vivan", "Developer", "Gandhinagar"],
    ["Alex", "Designer", "London"],
    ["Sam", "Engineer", "Toronto"],
  ],
};
