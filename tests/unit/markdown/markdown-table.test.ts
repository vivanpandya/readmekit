
import { describe, expect, it } from "vitest";

import {
  parseMarkdown,
  type MarkdownTable,
} from "@/lib/markdown/parser";

import {
  serializeTable,
} from "@/lib/markdown/serializer";

import {
  generateTable,
} from "@/lib/markdown/markdown-generator";

// --------------------------------------------------
// Markdown Table Parsing
// --------------------------------------------------

describe("Markdown Table Parsing", () => {
  it("should parse a basic Markdown table", () => {
    const markdown = [
      "| Name | Age |",
      "| --- | --- |",
      "| Vivan | 21 |",
      "| Alex | 22 |",
    ].join("\n");

    const result = parseMarkdown(markdown);

    expect(result.blocks).toContainEqual({
      type: "table",
      headers: ["Name", "Age"],
      alignments: ["left", "left"],
      rows: [
        ["Vivan", "21"],
        ["Alex", "22"],
      ],
      line: 1,
    });

    expect(result.tableCount).toBe(1);
  });

  it("should parse a table with no body rows", () => {
    const markdown = [
      "| Name | Age |",
      "| --- | --- |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    expect(table).toBeDefined();

    if (table?.type === "table") {
      expect(table.headers).toEqual(["Name", "Age"]);
      expect(table.rows).toEqual([]);
    }
  });

  it("should parse left, center and right alignments", () => {
    const markdown = [
      "| Name | Age | Score |",
      "| :--- | :---: | ---: |",
      "| Vivan | 21 | 95 |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    expect(table?.type).toBe("table");

    if (table?.type === "table") {
      expect(table.alignments).toEqual([
        "left",
        "center",
        "right",
      ]);
    }
  });

  it("should treat unspecified alignment as left", () => {
    const markdown = [
      "| Name | Age |",
      "| --- | --- |",
      "| Vivan | 21 |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.alignments).toEqual([
        "left",
        "left",
      ]);
    }
  });

  it("should trim whitespace from cells", () => {
    const markdown = [
      "|  Name  |  Age  |",
      "| --- | --- |",
      "|  Vivan  |  21  |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.headers).toEqual(["Name", "Age"]);
      expect(table.rows).toEqual([["Vivan", "21"]]);
    }
  });

  it("should fill missing cells with empty strings", () => {
    const markdown = [
      "| Name | Age | City |",
      "| --- | --- | --- |",
      "| Vivan | 21 |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.rows).toEqual([
        ["Vivan", "21", ""],
      ]);
    }
  });

  it("should ignore extra cells beyond the header count", () => {
    const markdown = [
      "| Name | Age |",
      "| --- | --- |",
      "| Vivan | 21 | Extra |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.rows).toEqual([
        ["Vivan", "21"],
      ]);
    }
  });

  it("should preserve escaped pipes inside cells", () => {
    const markdown = [
      "| Name | Description |",
      "| --- | --- |",
      String.raw`| Vivan | Frontend \| Backend |`,
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.rows).toEqual([
        ["Vivan", String.raw`Frontend \| Backend`],
      ]);
    }
  });

  it("should preserve pipes inside inline code", () => {
    const markdown = [
      "| Name | Example |",
      "| --- | --- |",
      "| Vivan | `a | b` |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    if (table?.type === "table") {
      expect(table.rows).toEqual([
        ["Vivan", "`a | b`"],
      ]);
    }
  });

  it("should stop parsing a table at a blank line", () => {
    const markdown = [
      "| Name |",
      "| --- |",
      "| Vivan |",
      "",
      "Paragraph after table.",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    expect(table?.type).toBe("table");

    if (table?.type === "table") {
      expect(table.rows).toEqual([["Vivan"]]);
    }

    expect(
      result.blocks.some(
        (block) =>
          block.type === "paragraph" &&
          block.content === "Paragraph after table."
      )
    ).toBe(true);
  });

  it("should not parse a table without a valid separator", () => {
    const markdown = [
      "| Name | Age |",
      "| Name | Age |",
    ].join("\n");

    const result = parseMarkdown(markdown);

    expect(
      result.blocks.some((block) => block.type === "table")
    ).toBe(false);
  });

  it("should record the correct starting line number", () => {
    const markdown = [
      "# Project",
      "",
      "| Name | Age |",
      "| --- | --- |",
      "| Vivan | 21 |",
    ].join("\n");

    const result = parseMarkdown(markdown);
    const table = result.blocks.find(
      (block) => block.type === "table"
    );

    expect(table?.line).toBe(3);
  });

  it("should count multiple tables", () => {
    const markdown = [
      "| Name |",
      "| --- |",
      "| Vivan |",
      "",
      "| City |",
      "| --- |",
      "| Banswara |",
    ].join("\n");

    const result = parseMarkdown(markdown);

    expect(result.tableCount).toBe(2);
  });
});

// --------------------------------------------------
// Markdown Table Serialization
// --------------------------------------------------

describe("serializeTable", () => {
  it("should serialize a basic table", () => {
        const table: MarkdownTable = {
        type: "table",
        line: 1,
        headers: ["Name", "Age"],
        alignments: ["left", "left"],
        rows: [
            ["Vivan", "21"],
            ["Alex", "22"],
        ],
        };
    expect(serializeTable(table)).toBe(
      [
        "| Name | Age |",
        "| --- | --- |",
        "| Vivan | 21 |",
        "| Alex | 22 |",
      ].join("\n")
    );
  });

  it("should return an empty string when headers are empty", () => {
    expect(
      serializeTable({
        type: "table",
        line: 1,
        headers: [],
        alignments: [],
        rows: [],
      })
    ).toBe("");
  });

  it("should serialize left alignment", () => {
    expect(
      serializeTable({
        type: "table",
        line: 1,
        headers: ["Name"],
        alignments: ["left"],
        rows: [],
      })
    ).toContain("| --- |");
  });

  it("should serialize center alignment", () => {
    expect(
      serializeTable({
        type: "table",
        line: 1,
        headers: ["Name"],
        alignments: ["center"],
        rows: [],
      })
    ).toContain("| :---: |");
  });

  it("should serialize right alignment", () => {
    expect(
      serializeTable({
        type: "table",
        line: 1,
        headers: ["Name"],
        alignments: ["right"],
        rows: [],
      })
    ).toContain("| ---: |");
  });

  it("should default missing alignments to left", () => {
    expect(
      serializeTable({
        type: "table",
        line: 1,
        headers: ["Name", "Age"],
        alignments: [],
        rows: [],
      })
    ).toContain("| --- | --- |");
  });

  it("should escape pipe characters in cells", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: ["Name", "Description"],
      alignments: ["left", "left"],
      rows: [["Vivan", "Frontend | Backend"]],
    });

    expect(result).toContain(String.raw`Frontend \| Backend`);
  });

  it("should escape backslashes in cells", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: ["Path"],
      alignments: ["left"],
      rows: [[String.raw`C:\Users\Vivan`]],
    });

    expect(result).toContain(
      String.raw`C:\\Users\\Vivan`
    );
  });

  it("should convert newlines inside cells to br tags", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: ["Description"],
      alignments: ["left"],
      rows: [["First line\nSecond line"]],
    });

    expect(result).toContain("First line<br>Second line");
  });

  it("should pad rows with missing cells", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: ["Name", "Age", "City"],
      alignments: ["left", "left", "left"],
      rows: [["Vivan", "21"]],
    });

    expect(result).toContain("| Vivan | 21 |  |");
  });

  it("should ignore extra row cells", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: ["Name", "Age"],
      alignments: ["left", "left"],
      rows: [["Vivan", "21", "Extra"]],
    });

    expect(result).toBe(
      [
        "| Name | Age |",
        "| --- | --- |",
        "| Vivan | 21 |",
      ].join("\n")
    );
  });

  it("should trim cell content", () => {
    const result = serializeTable({
      type: "table",
      line: 1,
      headers: [" Name "],
      alignments: ["left"],
      rows: [[" Vivan "]],
    });

    expect(result).toBe(
      "| Name |\n| --- |\n| Vivan |"
    );
  });
});

// --------------------------------------------------
// Markdown Table Generation
// --------------------------------------------------

describe("generateTable", () => {
  it("should generate a basic Markdown table", () => {
    expect(
      generateTable({
        headers: ["Name", "Age"],
        rows: [
          ["Vivan", 21],
          ["Alex", 22],
        ],
      })
    ).toBe(
      [
        "| Name | Age |",
        "| --- | --- |",
        "| Vivan | 21 |",
        "| Alex | 22 |",
      ].join("\n")
    );
  });

  it("should return an empty string for empty headers", () => {
    expect(
      generateTable({
        headers: [],
        rows: [["Vivan"]],
      })
    ).toBe("");
  });

  it("should generate left aligned columns", () => {
    const result = generateTable({
      headers: ["Name"],
      rows: [],
      alignments: ["left"],
    });

    expect(result).toContain("| --- |");
  });

  it("should generate center aligned columns", () => {
    const result = generateTable({
      headers: ["Name"],
      rows: [],
      alignments: ["center"],
    });

    expect(result).toContain("| :---: |");
  });

  it("should generate right aligned columns", () => {
    const result = generateTable({
      headers: ["Name"],
      rows: [],
      alignments: ["right"],
    });

    expect(result).toContain("| ---: |");
  });

  it("should default unspecified alignments to left", () => {
    const result = generateTable({
      headers: ["Name", "Age"],
      rows: [],
    });

    expect(result).toContain("| --- | --- |");
  });

  it("should escape pipe characters in headers and rows", () => {
    const result = generateTable({
      headers: ["Name", "Description"],
      rows: [["Vivan", "Frontend | Backend"]],
    });

    expect(result).toContain(
      String.raw`Frontend \| Backend`
    );
  });

  it("should convert newlines in cells to br tags", () => {
    const result = generateTable({
      headers: ["Description"],
      rows: [["First line\nSecond line"]],
    });

    expect(result).toContain("First line<br>Second line");
  });

  it("should convert null and undefined cells to empty strings", () => {
    const result = generateTable({
      headers: ["Name", "Age"],
      rows: [
        [null, undefined],
      ],
    });

    expect(result).toContain("|  |  |");
  });

  it("should convert numeric and boolean values to strings", () => {
    const result = generateTable({
      headers: ["Score", "Active"],
      rows: [[100, true]],
    });

    expect(result).toContain("| 100 | true |");
  });

  it("should pad rows with missing cells", () => {
    const result = generateTable({
      headers: ["Name", "Age", "City"],
      rows: [["Vivan", 21]],
    });

    expect(result).toContain("| Vivan | 21 |  |");
  });

  it("should ignore extra row cells", () => {
    const result = generateTable({
      headers: ["Name", "Age"],
      rows: [["Vivan", 21, "Extra"]],
    });

    expect(result).not.toContain("Extra");
  });

  it("should trim whitespace from cell values", () => {
    const result = generateTable({
      headers: [" Name "],
      rows: [[" Vivan "]],
    });

    expect(result).toContain("| Name |");
    expect(result).toContain("| Vivan |");
  });
});
