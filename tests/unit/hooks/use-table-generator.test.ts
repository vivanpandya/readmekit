
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  parseTableInput,
  useTableGenerator,
} from "@/features/table-generator/hooks/use-table-generator";

describe("parseTableInput", () => {
  it("should parse CSV input", () => {
    const result = parseTableInput(
      "Name,Age,City\nAlice,20,London\nBob,22,Paris"
    );

    expect(result.format).toBe("csv");
    expect(result.data.headers).toEqual([
      "Name",
      "Age",
      "City",
    ]);
    expect(result.data.rows).toEqual([
      ["Alice", "20", "London"],
      ["Bob", "22", "Paris"],
    ]);
  });

  it("should parse TSV input", () => {
    const result = parseTableInput(
      "Name\tAge\nAlice\t20\nBob\t22"
    );

    expect(result.format).toBe("tsv");
    expect(result.data.headers).toEqual(["Name", "Age"]);
    expect(result.data.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
  });

  it("should parse pipe-separated input", () => {
    const result = parseTableInput(
      "| Name | Age |\n| --- | --- |\n| Alice | 20 |\n| Bob | 22 |"
    );

    expect(result.format).toBe("pipe");
    expect(result.data.headers).toEqual(["Name", "Age"]);
    expect(result.data.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
  });

  it("should remove Markdown separator rows", () => {
    const result = parseTableInput(
      "Name|Age\n---|---\nAlice|20"
    );

    expect(result.data.rows).toEqual([["Alice", "20"]]);
  });

  it("should parse semicolon-separated CSV input", () => {
    const result = parseTableInput(
      "Name;Age\nAlice;20\nBob;22"
    );

    expect(result.format).toBe("csv");
    expect(result.data.headers).toEqual(["Name", "Age"]);
    expect(result.data.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
  });

  it("should parse CSV values containing commas inside quotes", () => {
    const result = parseTableInput(
      'Name,Description\nAlice,"Developer, Designer"'
    );

    expect(result.data.rows).toEqual([
      ["Alice", "Developer, Designer"],
    ]);
  });

  it("should parse escaped double quotes inside CSV values", () => {
    const result = parseTableInput(
      'Name,Description\nAlice,"She said ""Hello"""'
    );

    expect(result.data.rows).toEqual([
      ["Alice", 'She said "Hello"'],
    ]);
  });

  it("should preserve delimiters inside quoted CSV values", () => {
    const result = parseTableInput(
      'Name,Description\nAlice,"Frontend, Backend, Full Stack"'
    );

    expect(result.data.rows[0][1]).toBe(
      "Frontend, Backend, Full Stack"
    );
  });

  it("should parse CSV values containing line breaks inside quotes", () => {
    const result = parseTableInput(
      'Name,Description\nAlice,"First line\nSecond line"'
    );

    expect(result.data.rows).toEqual([
      ["Alice", "First line\nSecond line"],
    ]);
  });

  it("should handle Windows CRLF line endings", () => {
    const result = parseTableInput(
      "Name,Age\r\nAlice,20\r\nBob,22"
    );

    expect(result.data.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
  });

  it("should ignore completely empty rows", () => {
    const result = parseTableInput(
      "Name,Age\nAlice,20\n\n\nBob,22"
    );

    expect(result.data.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
  });

  it("should trim whitespace from table cells", () => {
    const result = parseTableInput(
      " Name , Age \n Alice , 20 "
    );

    expect(result.data.headers).toEqual(["Name", "Age"]);
    expect(result.data.rows).toEqual([["Alice", "20"]]);
  });

  it("should fill missing cells with empty strings", () => {
    const result = parseTableInput(
      "Name,Age,City\nAlice,20\nBob,22,Paris"
    );

    expect(result.data.rows).toEqual([
      ["Alice", "20", ""],
      ["Bob", "22", "Paris"],
    ]);
  });

  it("should detect HTML table input", () => {
    const result = parseTableInput(`
      <table>
        <tr><th>Name</th><th>Age</th></tr>
        <tr><td>Alice</td><td>20</td></tr>
      </table>
    `);

    expect(result.format).toBe("html");
    expect(result.data.headers).toEqual(["Name", "Age"]);
    expect(result.data.rows).toEqual([["Alice", "20"]]);
  });

  it("should parse HTML table cell content", () => {
    const result = parseTableInput(`
      <table>
        <tr><th>Name</th></tr>
        <tr><td>  Alice  </td></tr>
      </table>
    `);

    expect(result.data.rows).toEqual([["Alice"]]);
  });

  it("should throw an error when HTML contains no table", () => {
    expect(() =>
      parseTableInput("<div>No table here</div>")
    ).toThrow("No HTML table found in the provided content.");
  });

  it("should throw an error for empty input", () => {
    expect(() => parseTableInput("")).toThrow(
      "Please provide table data first."
    );
  });

  it("should throw an error for whitespace-only input", () => {
    expect(() => parseTableInput("   \n  ")).toThrow(
      "Please provide table data first."
    );
  });

  it("should throw an error when the input format cannot be detected", () => {
    expect(() => parseTableInput("Just one column")).toThrow(
      "Unable to detect a table format. Please provide CSV, TSV, pipe-separated or HTML table data."
    );
  });

  it("should throw an error when input contains only a Markdown separator", () => {
    expect(() => parseTableInput("| --- | --- |")).toThrow(
      "The provided table does not contain any data."
    );
  });

  it("should throw an error when no table data is found", () => {
    expect(() => parseTableInput(",,\n,,")).toThrow(
      "No table data found in the provided input."
    );
  });
});

describe("useTableGenerator", () => {
  beforeEach(() => {
    // Each renderHook call creates an independent hook instance.
  });

  it("should initialize with default state", () => {
    const { result } = renderHook(() => useTableGenerator());

    expect(result.current.status).toBe("idle");
    expect(result.current.headers).toEqual([]);
    expect(result.current.rows).toEqual([]);
    expect(result.current.alignments).toEqual([]);
    expect(result.current.inputFormat).toBe("unknown");
    expect(result.current.error).toBeNull();
  });

  it("should expose an empty Markdown string initially", () => {
    const { result } = renderHook(() => useTableGenerator());

    expect(result.current.markdown).toBeDefined();
    expect(typeof result.current.markdown).toBe("string");
  });

  it("should parse CSV input and update the hook state", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput(
        "Name,Age\nAlice,20\nBob,22"
      );
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.inputFormat).toBe("csv");
    expect(result.current.headers).toEqual(["Name", "Age"]);
    expect(result.current.rows).toEqual([
      ["Alice", "20"],
      ["Bob", "22"],
    ]);
    expect(result.current.error).toBeNull();
  });

  it("should initialize left alignment for every column", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age,City\nAlice,20,London");
    });

    expect(result.current.alignments).toEqual([
      "left",
      "left",
      "left",
    ]);
  });

  it("should update column alignments", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age,City\nAlice,20,London");
    });

    act(() => {
      result.current.setAlignments([
        "center",
        "right",
        "left",
      ]);
    });

    expect(result.current.alignments).toEqual([
      "center",
      "right",
      "left",
    ]);
  });

  it("should fill missing alignments with left alignment", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age,City\nAlice,20,London");
    });

    act(() => {
      result.current.setAlignments(["center"]);
    });

    expect(result.current.alignments).toEqual([
      "center",
      "left",
      "left",
    ]);
  });

  it("should ignore extra alignments beyond the column count", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.setAlignments([
        "center",
        "right",
        "left",
      ]);
    });

    expect(result.current.alignments).toEqual([
      "center",
      "right",
    ]);
  });

  it("should update a header", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.updateHeader(0, "Full Name");
    });

    expect(result.current.headers).toEqual([
      "Full Name",
      "Age",
    ]);
  });

  it("should not change headers for an invalid header index", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.updateHeader(10, "Invalid");
    });

    expect(result.current.headers).toEqual(["Name", "Age"]);
  });

  it("should update a table cell", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput(
        "Name,Age\nAlice,20\nBob,22"
      );
    });

    act(() => {
      result.current.updateCell(0, 1, "25");
    });

    expect(result.current.rows[0]).toEqual(["Alice", "25"]);
  });

  it("should not change cells for invalid row indexes", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.updateCell(10, 0, "Invalid");
    });

    expect(result.current.rows).toEqual([["Alice", "20"]]);
  });

  it("should not change cells for invalid column indexes", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.updateCell(0, 10, "Invalid");
    });

    expect(result.current.rows).toEqual([["Alice", "20"]]);
  });

  it("should add a new empty row", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.addRow();
    });

    expect(result.current.rows).toEqual([
      ["Alice", "20"],
      ["", ""],
    ]);
  });

  it("should not add a row when there are no headers", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.addRow();
    });

    expect(result.current.rows).toEqual([]);
  });

  it("should remove a row by index", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput(
        "Name,Age\nAlice,20\nBob,22"
      );
    });

    act(() => {
      result.current.removeRow(0);
    });

    expect(result.current.rows).toEqual([["Bob", "22"]]);
  });

  it("should handle removing a row with an invalid index", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.removeRow(10);
    });

    expect(result.current.rows).toEqual([["Alice", "20"]]);
  });

  it("should add a new column with a generated name", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.addColumn();
    });

    expect(result.current.headers).toEqual([
      "Name",
      "Age",
      "Column 3",
    ]);
    expect(result.current.rows).toEqual([
      ["Alice", "20", ""],
    ]);
    expect(result.current.alignments).toEqual([
      "left",
      "left",
      "left",
    ]);
  });

  it("should add a column to every existing row", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput(
        "Name,Age\nAlice,20\nBob,22"
      );
    });

    act(() => {
      result.current.addColumn();
    });

    expect(result.current.rows).toEqual([
      ["Alice", "20", ""],
      ["Bob", "22", ""],
    ]);
  });

  it("should remove a column by index", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput(
        "Name,Age,City\nAlice,20,London"
      );
    });

    act(() => {
      result.current.removeColumn(1);
    });

    expect(result.current.headers).toEqual([
      "Name",
      "City",
    ]);
    expect(result.current.rows).toEqual([
      ["Alice", "London"],
    ]);
    expect(result.current.alignments).toEqual([
      "left",
      "left",
    ]);
  });

  it("should not remove the last remaining column", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name\nAlice");
    });

    act(() => {
      result.current.removeColumn(0);
    });

    expect(result.current.headers).toEqual(["Name"]);
    expect(result.current.rows).toEqual([["Alice"]]);
  });

  it("should handle removing a column with an invalid index", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.removeColumn(10);
    });

    expect(result.current.headers).toEqual(["Name", "Age"]);
    expect(result.current.rows).toEqual([["Alice", "20"]]);
  });

  it("should generate Markdown after parsing input", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    expect(typeof result.current.markdown).toBe("string");
    expect(result.current.markdown.length).toBeGreaterThan(0);
    expect(result.current.markdown).toContain("Name");
    expect(result.current.markdown).toContain("Alice");
  });

  it("should update Markdown when a header changes", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    const previousMarkdown = result.current.markdown;

    act(() => {
      result.current.updateHeader(0, "Full Name");
    });

    expect(result.current.markdown).not.toBe(previousMarkdown);
    expect(result.current.markdown).toContain("Full Name");
  });

  it("should update Markdown when a cell changes", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    const previousMarkdown = result.current.markdown;

    act(() => {
      result.current.updateCell(0, 1, "30");
    });

    expect(result.current.markdown).not.toBe(previousMarkdown);
    expect(result.current.markdown).toContain("30");
  });

  it("should set error state for invalid input", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe(
      "Please provide table data first."
    );
    expect(result.current.headers).toEqual([]);
    expect(result.current.rows).toEqual([]);
    expect(result.current.alignments).toEqual([]);
    expect(result.current.inputFormat).toBe("unknown");
  });

  it("should clear previous data when parsing fails", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    expect(result.current.headers).toEqual(["Name", "Age"]);

    act(() => {
      result.current.parseInput("");
    });

    expect(result.current.status).toBe("error");
    expect(result.current.headers).toEqual([]);
    expect(result.current.rows).toEqual([]);
  });

  it("should clear previous errors after successful parsing", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("");
    });

    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.error).toBeNull();
    expect(result.current.headers).toEqual(["Name", "Age"]);
  });

  it("should reset the table to its initial state", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
      result.current.setAlignments(["center", "right"]);
    });

    act(() => {
      result.current.resetTable();
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.headers).toEqual([]);
    expect(result.current.rows).toEqual([]);
    expect(result.current.alignments).toEqual([]);
    expect(result.current.inputFormat).toBe("unknown");
    expect(result.current.error).toBeNull();
    expect(result.current.markdown).toBeDefined();
  });

  it("should allow parsing new input after resetting", () => {
    const { result } = renderHook(() => useTableGenerator());

    act(() => {
      result.current.parseInput("Name,Age\nAlice,20");
    });

    act(() => {
      result.current.resetTable();
    });

    act(() => {
      result.current.parseInput("Product,Price\nLaptop,50000");
    });

    expect(result.current.status).toBe("completed");
    expect(result.current.headers).toEqual([
      "Product",
      "Price",
    ]);
    expect(result.current.rows).toEqual([
      ["Laptop", "50000"],
    ]);
  });
});