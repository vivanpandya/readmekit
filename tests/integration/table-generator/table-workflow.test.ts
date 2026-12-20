
// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  generateMarkdownTable,
} from "@/features/table-generator/components/table-preview";

import {
  parseTableInput,
  useTableGenerator,
} from "@/features/table-generator/hooks/use-table-generator";

import type { ColumnAlignment } from "@/features/table-generator/components/alignment-controls";

describe("Table Generator Workflow", () => {
  describe("CSV parsing", () => {
    it("should parse standard CSV input", () => {
      const input = [
        "Name,Role,Location",
        "Vivan,Developer,Gandhinagar",
        "Alex,Designer,London",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.format).toBe("csv");
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
        "Location",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer", "Gandhinagar"],
        ["Alex", "Designer", "London"],
      ]);
    });

    it("should parse CSV values containing commas inside quotes", () => {
      const input = [
        "Name,Description",
        '"Vivan","Developer, Full Stack"',
        '"Alex","Designer, UI"',
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.headers).toEqual([
        "Name",
        "Description",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer, Full Stack"],
        ["Alex", "Designer, UI"],
      ]);
    });

    it("should handle escaped double quotes inside CSV values", () => {
      const input = [
        "Name,Description",
        '"Vivan","He said ""Hello"""',
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.rows).toEqual([
        ["Vivan", 'He said "Hello"'],
      ]);
    });

    it("should parse semicolon-separated input as CSV format", () => {
      const input = [
        "Name;Role;Location",
        "Vivan;Developer;Gandhinagar",
        "Alex;Designer;London",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.format).toBe("csv");
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
        "Location",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer", "Gandhinagar"],
        ["Alex", "Designer", "London"],
      ]);
    });

    it("should handle Windows line endings", () => {
      const input =
        "Name,Role\r\nVivan,Developer\r\nAlex,Designer";

      const result = parseTableInput(input);

      expect(result.format).toBe("csv");
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
        ["Alex", "Designer"],
      ]);
    });
  });

  describe("TSV parsing", () => {
    it("should parse tab-separated input", () => {
      const input = [
        "Name\tRole\tLocation",
        "Vivan\tDeveloper\tGandhinagar",
        "Alex\tDesigner\tLondon",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.format).toBe("tsv");
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
        "Location",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer", "Gandhinagar"],
        ["Alex", "Designer", "London"],
      ]);
    });

    it("should preserve tabs inside quoted TSV values", () => {
      const input = [
        "Name\tDescription",
        '"Vivan"\t"Developer\tFull Stack"',
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.format).toBe("tsv");
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer\tFull Stack"],
      ]);
    });
  });

  describe("Pipe-separated Markdown parsing", () => {
    it("should parse a Markdown pipe table", () => {
      const input = [
        "| Name | Role |",
        "| --- | --- |",
        "| Vivan | Developer |",
        "| Alex | Designer |",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.format).toBe("pipe");
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
        ["Alex", "Designer"],
      ]);
    });

    it("should remove Markdown alignment separator rows", () => {
      const input = [
        "| Name | Role |",
        "| :--- | ---: |",
        "| Vivan | Developer |",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
      ]);
    });

    it("should trim whitespace around pipe table cells", () => {
      const input = [
        "|  Name  |  Role  |",
        "| Vivan  | Developer |",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.headers).toEqual([
        "Name",
        "Role",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
      ]);
    });
  });

  describe("HTML table parsing", () => {
    it("should parse an HTML table", () => {
      const input = `
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th></tr>
          </thead>
          <tbody>
            <tr><td>Vivan</td><td>Developer</td></tr>
            <tr><td>Alex</td><td>Designer</td></tr>
          </tbody>
        </table>
      `;

      const result = parseTableInput(input);

      expect(result.format).toBe("html");
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
        ["Alex", "Designer"],
      ]);
    });

    it("should trim HTML cell text", () => {
      const input = `
        <table>
          <tr><th> Name </th><th> Role </th></tr>
          <tr><td> Vivan </td><td> Developer </td></tr>
        </table>
      `;

      const result = parseTableInput(input);

      expect(result.data.headers).toEqual([
        "Name",
        "Role",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
      ]);
    });

    it("should throw when HTML contains no table", () => {
      expect(() =>
        parseTableInput("<div>No table here</div>"),
      ).toThrow("No HTML table found in the provided content.");
    });
  });

  describe("Table normalization", () => {
    it("should trim whitespace from headers and cells", () => {
      const input = " Name , Role \n Vivan , Developer ";

      const result = parseTableInput(input);

      expect(result.data.headers).toEqual([
        "Name",
        "Role",
      ]);
      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
      ]);
    });

    it("should normalize rows with missing cells", () => {
      const input = [
        "Name,Role,Location",
        "Vivan,Developer",
        "Alex,Designer,London",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.rows).toEqual([
        ["Vivan", "Developer", ""],
        ["Alex", "Designer", "London"],
      ]);
    });

    it("should normalize rows with extra cells", () => {
      const input = [
        "Name,Role",
        "Vivan,Developer,Gandhinagar",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.headers).toHaveLength(3);
      expect(result.data.headers).toEqual([
        "Name",
        "Role",
        "Gandhinagar",
      ]);
      expect(result.data.rows).toEqual([]);
    });

    it("should ignore completely empty rows", () => {
      const input = [
        "Name,Role",
        "Vivan,Developer",
        ",",
        "Alex,Designer",
      ].join("\n");

      const result = parseTableInput(input);

      expect(result.data.rows).toEqual([
        ["Vivan", "Developer"],
        ["Alex", "Designer"],
      ]);
    });

    it("should throw when only Markdown separator rows are provided", () => {
      const input = "| --- | --- |";

      expect(() => parseTableInput(input)).toThrow(
        "The provided table does not contain any data.",
      );
    });

    it("should throw when the input format cannot be detected", () => {
      expect(() =>
        parseTableInput("This is plain text without delimiters"),
      ).toThrow(
        "Unable to detect a table format. Please provide CSV, TSV, pipe-separated or HTML table data.",
      );
    });

    it("should throw when input is empty", () => {
      expect(() => parseTableInput("")).toThrow(
        "Please provide table data first.",
      );
    });

    it("should throw when input contains only whitespace", () => {
      expect(() => parseTableInput("   \n   ")).toThrow(
        "Please provide table data first.",
      );
    });
  });

  describe("Markdown table generation", () => {
    const headers = ["Name", "Role", "Location"];
    const rows = [
      ["Vivan", "Developer", "Gandhinagar"],
      ["Alex", "Designer", "London"],
    ];

    it("should generate a valid Markdown table", () => {
      const markdown = generateMarkdownTable(
        headers,
        rows,
        ["left", "left", "left"],
      );

      expect(markdown).toBe(
        [
          "| Name | Role | Location |",
          "| :--- | :--- | :--- |",
          "| Vivan | Developer | Gandhinagar |",
          "| Alex | Designer | London |",
        ].join("\n"),
      );
    });

    it("should generate left alignment separators", () => {
      const markdown = generateMarkdownTable(
        ["Name"],
        [["Vivan"]],
        ["left"],
      );

      expect(markdown).toContain("| :--- |");
    });

    it("should generate center alignment separators", () => {
      const markdown = generateMarkdownTable(
        ["Name"],
        [["Vivan"]],
        ["center"],
      );

      expect(markdown).toContain("| :---: |");
    });

    it("should generate right alignment separators", () => {
      const markdown = generateMarkdownTable(
        ["Name"],
        [["Vivan"]],
        ["right"],
      );

      expect(markdown).toContain("| ---: |");
    });

    it("should support different alignments for each column", () => {
      const markdown = generateMarkdownTable(
        headers,
        rows,
        ["left", "center", "right"],
      );

      expect(markdown).toContain(
        "| :--- | :---: | ---: |",
      );
    });

    it("should escape pipe characters inside cells", () => {
      const markdown = generateMarkdownTable(
        ["Name", "Description"],
        [["Vivan", "Frontend | Backend"]],
        ["left", "left"],
      );

      expect(markdown).toContain("Frontend \\| Backend");
    });

    it("should convert newlines inside cells to HTML line breaks", () => {
      const markdown = generateMarkdownTable(
        ["Name", "Description"],
        [["Vivan", "Frontend\nBackend"]],
        ["left", "left"],
      );

      expect(markdown).toContain("Frontend<br>Backend");
    });

    it("should trim cell values", () => {
      const markdown = generateMarkdownTable(
        [" Name "],
        [[" Vivan "]],
        ["left"],
      );

      expect(markdown).toContain("| Name |");
      expect(markdown).toContain("| Vivan |");
    });

    it("should use empty strings for missing row cells", () => {
      const markdown = generateMarkdownTable(
        ["Name", "Role"],
        [["Vivan"]],
        ["left", "left"],
      );

      expect(markdown).toContain("| Vivan |  |");
    });

    it("should return an empty string when there are no headers", () => {
      expect(
        generateMarkdownTable([], [], []),
      ).toBe("");
    });

    it("should default missing alignments to left", () => {
      const markdown = generateMarkdownTable(
        ["Name", "Role"],
        [["Vivan", "Developer"]],
        ["center"],
      );

      expect(markdown).toContain("| :---: | :--- |");
    });
  });

  describe("useTableGenerator hook", () => {
    const CSV_INPUT = [
      "Name,Role,Location",
      "Vivan,Developer,Gandhinagar",
      "Alex,Designer,London",
    ].join("\n");

    it("should initialize with idle state", () => {
      const { result } = renderHook(() => useTableGenerator());

      expect(result.current.status).toBe("idle");
      expect(result.current.headers).toEqual([]);
      expect(result.current.rows).toEqual([]);
      expect(result.current.alignments).toEqual([]);
      expect(result.current.inputFormat).toBe("unknown");
      expect(result.current.markdown).toBe("");
      expect(result.current.error).toBeNull();
    });

    it("should parse CSV and update hook state", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.inputFormat).toBe("csv");
      expect(result.current.headers).toEqual([
        "Name",
        "Role",
        "Location",
      ]);
      expect(result.current.rows).toHaveLength(2);
      expect(result.current.alignments).toEqual([
        "left",
        "left",
        "left",
      ]);
      expect(result.current.error).toBeNull();
    });

    it("should generate Markdown after parsing input", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      expect(result.current.markdown).toContain(
        "| Name | Role | Location |",
      );
      expect(result.current.markdown).toContain(
        "| Vivan | Developer | Gandhinagar |",
      );
    });

    it("should parse TSV input through the hook", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput("Name\tRole\nVivan\tDeveloper");
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.inputFormat).toBe("tsv");
      expect(result.current.headers).toEqual(["Name", "Role"]);
    });

    it("should parse HTML input through the hook", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(
          "<table><tr><th>Name</th></tr><tr><td>Vivan</td></tr></table>",
        );
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.inputFormat).toBe("html");
      expect(result.current.headers).toEqual(["Name"]);
      expect(result.current.rows).toEqual([["Vivan"]]);
    });

    it("should set error state when parsing invalid input", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput("");
      });

      expect(result.current.status).toBe("error");
      expect(result.current.headers).toEqual([]);
      expect(result.current.rows).toEqual([]);
      expect(result.current.alignments).toEqual([]);
      expect(result.current.inputFormat).toBe("unknown");
      expect(result.current.error).toBe(
        "Please provide table data first.",
      );
    });

    it("should clear a previous error after valid parsing", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput("");
      });

      expect(result.current.status).toBe("error");

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      expect(result.current.status).toBe("completed");
      expect(result.current.error).toBeNull();
      expect(result.current.headers).toHaveLength(3);
    });

    it("should replace existing table data when new input is parsed", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.parseInput("Product,Price\nLaptop,50000");
      });

      expect(result.current.headers).toEqual([
        "Product",
        "Price",
      ]);
      expect(result.current.rows).toEqual([["Laptop", "50000"]]);
    });

    it("should update a column header", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.updateHeader(0, "Full Name");
      });

      expect(result.current.headers[0]).toBe("Full Name");
      expect(result.current.markdown).toContain("Full Name");
    });

    it("should update a table cell", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.updateCell(0, 1, "Full Stack Developer");
      });

      expect(result.current.rows[0][1]).toBe(
        "Full Stack Developer",
      );
      expect(result.current.markdown).toContain(
        "Full Stack Developer",
      );
    });

    it("should add a new row with empty cells", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.addRow();
      });

      expect(result.current.rows).toHaveLength(3);
      expect(result.current.rows[2]).toEqual(["", "", ""]);
    });

    it("should remove a row", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.removeRow(0);
      });

      expect(result.current.rows).toHaveLength(1);
      expect(result.current.rows[0]).toEqual([
        "Alex",
        "Designer",
        "London",
      ]);
    });

    it("should add a new column to headers, rows and alignments", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.addColumn();
      });

      expect(result.current.headers).toHaveLength(4);
      expect(result.current.headers[3]).toBe("Column 4");
      expect(result.current.rows[0]).toHaveLength(4);
      expect(result.current.rows[0][3]).toBe("");
      expect(result.current.alignments).toHaveLength(4);
      expect(result.current.alignments[3]).toBe("left");
    });

    it("should remove a column from headers, rows and alignments", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.removeColumn(1);
      });

      expect(result.current.headers).toEqual([
        "Name",
        "Location",
      ]);
      expect(result.current.rows[0]).toEqual([
        "Vivan",
        "Gandhinagar",
      ]);
      expect(result.current.alignments).toHaveLength(2);
    });

    it("should not remove the last remaining column", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput("Name\nVivan");
      });

      act(() => {
        result.current.removeColumn(0);
      });

      expect(result.current.headers).toEqual(["Name"]);
      expect(result.current.rows).toEqual([["Vivan"]]);
    });

    it("should not add rows when there are no headers", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.addRow();
      });

      expect(result.current.rows).toEqual([]);
    });

    it("should update column alignments", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      const alignments: ColumnAlignment[] = [
        "left",
        "center",
        "right",
      ];

      act(() => {
        result.current.setAlignments(alignments);
      });

      expect(result.current.alignments).toEqual(alignments);
      expect(result.current.markdown).toContain(
        "| :--- | :---: | ---: |",
      );
    });

    it("should fill missing alignments with left alignment", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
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

    it("should ignore extra alignment values", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput("Name,Role\nVivan,Developer");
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

    it("should reset all table state", () => {
      const { result } = renderHook(() => useTableGenerator());

      act(() => {
        result.current.parseInput(CSV_INPUT);
      });

      act(() => {
        result.current.setAlignments(["center", "right", "left"]);
      });

      act(() => {
        result.current.resetTable();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.headers).toEqual([]);
      expect(result.current.rows).toEqual([]);
      expect(result.current.alignments).toEqual([]);
      expect(result.current.inputFormat).toBe("unknown");
      expect(result.current.markdown).toBe("");
      expect(result.current.error).toBeNull();
    });
  });
});
