
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import TablePreview, {
  generateMarkdownTable,
} from "@/features/table-generator/components/table-preview";

import type { ColumnAlignment } from "@/features/table-generator/components/alignment-controls";

const headers = ["Name", "Role", "Location"];
const rows = [
  ["Vivan", "Developer", "Gandhinagar"],
  ["Alex", "Designer", "London"],
];
const alignments: ColumnAlignment[] = ["left", "center", "right"];

describe("generateMarkdownTable", () => {
  it("should generate a Markdown table with headers", () => {
    const result = generateMarkdownTable(headers, [], alignments);

    expect(result).toContain("| Name | Role | Location |");
  });

  it("should generate Markdown rows", () => {
    const result = generateMarkdownTable(headers, rows, alignments);

    expect(result).toContain("| Vivan | Developer | Gandhinagar |");
    expect(result).toContain("| Alex | Designer | London |");
  });

  it("should generate the correct alignment separators", () => {
    const result = generateMarkdownTable(headers, [], alignments);
    const lines = result.split("\n");

    expect(lines[1]).toBe("| :--- | :---: | ---: |");
  });

  it("should use left alignment when an alignment is missing", () => {
    const result = generateMarkdownTable(
      headers,
      [],
      ["center"],
    );

    expect(result.split("\n")[1]).toBe("| :---: | :--- | :--- |");
  });

  it("should return an empty string when there are no headers", () => {
    expect(generateMarkdownTable([], rows, [])).toBe("");
  });

  it("should escape pipe characters inside cells", () => {
    const result = generateMarkdownTable(
      ["Name", "Description"],
      [["Vivan", "Frontend | Backend"]],
      ["left", "left"],
    );

    expect(result).toContain("Frontend \\| Backend");
  });

  it("should replace newlines inside cells with HTML line breaks", () => {
    const result = generateMarkdownTable(
      ["Name", "Description"],
      [["Vivan", "Frontend\nBackend"]],
      ["left", "left"],
    );

    expect(result).toContain("Frontend<br>Backend");
  });

  it("should trim whitespace from headers and cell values", () => {
    const result = generateMarkdownTable(
      [" Name ", " Role "],
      [[" Vivan ", " Developer "]],
      ["left", "left"],
    );

    expect(result).toContain("| Name | Role |");
    expect(result).toContain("| Vivan | Developer |");
  });

  it("should fill missing row cells with empty strings", () => {
    const result = generateMarkdownTable(
      ["Name", "Role", "Location"],
      [["Vivan"]],
      ["left", "left", "left"],
    );

    expect(result).toContain("| Vivan |  |  |");
  });

  it("should ignore extra row cells beyond the header count", () => {
    const result = generateMarkdownTable(
      ["Name", "Role"],
      [["Vivan", "Developer", "Extra"]],
      ["left", "left"],
    );

    expect(result).toContain("| Vivan | Developer |");
    expect(result).not.toContain("Extra");
  });

  it("should generate a header and separator without data rows", () => {
    const result = generateMarkdownTable(
      ["Name", "Role"],
      [],
      ["left", "center"],
    );

    expect(result.split("\n")).toHaveLength(2);
  });

  it("should support empty cell values", () => {
    const result = generateMarkdownTable(
      ["Name", "Role"],
      [["", ""]],
      ["left", "left"],
    );

    expect(result).toContain("|  |  |");
  });
});

describe("TablePreview", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });

    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof TablePreview>> = {},
  ) => {
    return render(
      <TablePreview
        headers={headers}
        rows={rows}
        alignments={alignments}
        {...props}
      />,
    );
  };

  describe("Rendering", () => {
    it("should render the Table Preview heading", () => {
      renderComponent();

      expect(screen.getByText("Table Preview")).toBeInTheDocument();
    });

    it("should render the component description", () => {
      renderComponent();

      expect(
        screen.getByText("Preview and export your Markdown table."),
      ).toBeInTheDocument();
    });

    it("should render the Markdown ready badge", () => {
      renderComponent();

      expect(screen.getByText("Markdown ready")).toBeInTheDocument();
    });

    it("should render all table headers", () => {
      renderComponent();

      headers.forEach((header) => {
        expect(screen.getByRole("columnheader", { name: header })).toBeInTheDocument();
      });
    });

    it("should render all table rows", () => {
      renderComponent();

      expect(screen.getByText("Vivan")).toBeInTheDocument();
      expect(screen.getByText("Developer")).toBeInTheDocument();
      expect(screen.getByText("Gandhinagar")).toBeInTheDocument();
      expect(screen.getByText("Alex")).toBeInTheDocument();
      expect(screen.getByText("Designer")).toBeInTheDocument();
      expect(screen.getByText("London")).toBeInTheDocument();
    });

    it("should render the correct column count", () => {
      renderComponent();

      expect(screen.getByText("3", { selector: "strong" })).toBeInTheDocument();
      expect(screen.getByText("columns")).toBeInTheDocument();
    });

    it("should render the correct row count", () => {
      renderComponent();

      expect(screen.getByText("2", { selector: "strong" })).toBeInTheDocument();
      expect(screen.getByText("rows")).toBeInTheDocument();
    });

    it("should render the Table Preview and Markdown tabs", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /Table Preview/i }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: /Markdown/i }),
      ).toBeInTheDocument();
    });

    it("should render the Copy Markdown button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      ).toBeInTheDocument();
    });

    it("should render the Download button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /Download .md/i }),
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-table-preview",
      });

      expect(container.firstChild).toHaveClass("custom-table-preview");
    });
  });

  describe("Empty state", () => {
    it("should render the empty state when headers are empty", () => {
      renderComponent({
        headers: [],
        rows: [],
        alignments: [],
      });

      expect(screen.getByText("Table Preview")).toBeInTheDocument();

      expect(
        screen.getByText("Add your table data to see the generated preview."),
      ).toBeInTheDocument();
    });

    it("should not render export buttons in the empty state", () => {
      renderComponent({
        headers: [],
        rows: [],
        alignments: [],
      });

      expect(
        screen.queryByRole("button", { name: /Copy Markdown/i }),
      ).not.toBeInTheDocument();

      expect(
        screen.queryByRole("button", { name: /Download .md/i }),
      ).not.toBeInTheDocument();
    });

    it("should render an empty row message when headers exist but rows are empty", () => {
      renderComponent({
        headers: ["Name", "Role"],
        rows: [],
        alignments: ["left", "center"],
      });

      expect(
        screen.getByText("No table rows available."),
      ).toBeInTheDocument();
    });

    it("should display fallback column names for empty headers", () => {
      renderComponent({
        headers: ["", "Role"],
        rows: [["Vivan", "Developer"]],
        alignments: ["left", "left"],
      });

      expect(screen.getByRole("columnheader", { name: "Column 1" })).toBeInTheDocument();
      expect(screen.getByRole("columnheader", { name: "Role" })).toBeInTheDocument();
    });
  });

  describe("Table alignment", () => {
    it("should apply left alignment to the first column", () => {
      renderComponent();

      expect(screen.getByRole("columnheader", { name: "Name" })).toHaveClass(
        "text-left",
      );
    });

    it("should apply center alignment to the second column", () => {
      renderComponent();

      expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass(
        "text-center",
      );
    });

    it("should apply right alignment to the third column", () => {
      renderComponent();

      expect(screen.getByRole("columnheader", { name: "Location" })).toHaveClass(
        "text-right",
      );
    });

    it("should apply alignment classes to body cells", () => {
      renderComponent();

      expect(screen.getByRole("cell", { name: "Vivan" })).toHaveClass("text-left");
      expect(screen.getByRole("cell", { name: "Developer" })).toHaveClass("text-center");
      expect(screen.getByRole("cell", { name: "Gandhinagar" })).toHaveClass("text-right");
    });

    it("should default missing alignments to left", () => {
      renderComponent({
        alignments: ["center"],
      });

      expect(screen.getByRole("columnheader", { name: "Name" })).toHaveClass(
        "text-center",
      );

      expect(screen.getByRole("columnheader", { name: "Role" })).toHaveClass(
        "text-left",
      );
    });
  });

  describe("Markdown tab", () => {
    it("should show the rendered table by default", () => {
      renderComponent();

      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(screen.queryByText("Markdown Source")).not.toBeInTheDocument();
    });

    it("should switch to the Markdown tab", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Markdown/i }),
      );

      expect(screen.getByText("Markdown Source")).toBeInTheDocument();
      expect(screen.getByText("table.md")).toBeInTheDocument();
    });

    it("should display the generated Markdown source", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Markdown/i }),
      );

      expect(
        screen.getByText("| Name | Role | Location |"),
      ).toBeInTheDocument();

      expect(
        screen.getByText("| Vivan | Developer | Gandhinagar |"),
      ).toBeInTheDocument();
    });

    it("should hide the rendered table when Markdown tab is active", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Markdown/i }),
      );

      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("should switch back to the table preview", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Markdown/i }),
      );

      fireEvent.click(
        screen.getByRole("button", { name: /Table Preview/i }),
      );

      expect(screen.getByRole("table")).toBeInTheDocument();
    });

    it("should display a custom filename", () => {
      renderComponent({ fileName: "employees.md" });

      fireEvent.click(
        screen.getByRole("button", { name: /Markdown/i }),
      );

      expect(screen.getByText("employees.md")).toBeInTheDocument();
    });
  });

  describe("Copy Markdown", () => {
    it("should copy generated Markdown to clipboard", async () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      );

      await waitFor(() => {
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
          generateMarkdownTable(headers, rows, alignments),
        );
      });
    });

    it("should show Copied! after successful copying", async () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      );

      expect(await screen.findByText("Copied!")).toBeInTheDocument();
    });

    it("should reset copied state after two seconds", async () => {
      vi.useFakeTimers();

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      );

      await vi.waitFor(() => {
        expect(screen.getByText("Copied!")).toBeInTheDocument();
      });

      await vi.advanceTimersByTimeAsync(2000);

      expect(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      ).toBeInTheDocument();
    });

    it("should not show Copied! when clipboard copying fails", async () => {
      vi.mocked(navigator.clipboard.writeText).mockRejectedValueOnce(
        new Error("Clipboard unavailable"),
      );

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Copy Markdown/i }),
      );

      await waitFor(() => {
        expect(
          screen.queryByText("Copied!"),
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("Download Markdown", () => {
    it("should create a Markdown Blob", () => {
      const blobSpy = vi.spyOn(globalThis, "Blob");

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(blobSpy).toHaveBeenCalledWith(
        [generateMarkdownTable(headers, rows, alignments)],
        { type: "text/markdown;charset=utf-8" },
      );
    });

    it("should create a download URL", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    });

    it("should download using the default filename", () => {
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(() => {});

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(clickSpy).toHaveBeenCalled();

      const link = document.querySelector('a[download="table.md"]');
      expect(link).toBeNull();
    });

    it("should append .md when the filename has no extension", () => {
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(function (this: HTMLAnchorElement) {
          expect(this.download).toBe("employees.md");
        });

      renderComponent({ fileName: "employees" });

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(clickSpy).toHaveBeenCalled();
    });

    it("should preserve an existing .md extension", () => {
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(function (this: HTMLAnchorElement) {
          expect(this.download).toBe("employees.md");
        });

      renderComponent({ fileName: "employees.md" });

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(clickSpy).toHaveBeenCalled();
    });

    it("should schedule the download URL for revocation", () => {
      vi.useFakeTimers();

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: /Download .md/i }),
      );

      expect(URL.revokeObjectURL).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1000);

      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
    });
  });
});
