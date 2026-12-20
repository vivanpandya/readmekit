
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import TableInput from "@/features/table-generator/components/table-input";

describe("TableInput", () => {
  const MOCK_CSV = "Name,Role,Location\nVivan,Developer,Gandhinagar";
  const MOCK_TSV = "Name\tRole\tLocation\nVivan\tDeveloper\tGandhinagar";
  const MOCK_HTML = "<table><tr><td>Vivan</td></tr></table>";
  const MOCK_TEXT = "Name | Role | Location";

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof TableInput>> = {},
  ) => {
    const onChange = props.onChange ?? vi.fn();

    const result = render(
      <TableInput
        value=""
        onChange={onChange}
        {...props}
      />,
    );

    return { ...result, onChange };
  };

  const getFileInput = () =>
    document.querySelector('input[type="file"]') as HTMLInputElement;

  const uploadFile = (file: File) => {
    fireEvent.change(getFileInput(), {
      target: { files: [file] },
    });
  };

  describe("Rendering", () => {
    it("should render the Table Input heading", () => {
      renderComponent();

      expect(screen.getByText("Table Input")).toBeInTheDocument();
    });

    it("should render the component description", () => {
      renderComponent();

      expect(
        screen.getByText("Paste or upload your tabular data."),
      ).toBeInTheDocument();
    });

    it("should render the data textarea", () => {
      renderComponent();

      expect(screen.getByLabelText("Your data")).toBeInTheDocument();
    });

    it("should render the upload section", () => {
      renderComponent();

      expect(screen.getByText("Upload a data file")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Browse files/i }),
      ).toBeInTheDocument();
    });

    it("should render the sample data button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /Load sample data/i }),
      ).toBeInTheDocument();
    });

    it("should render the clear input button", () => {
      renderComponent({ value: MOCK_CSV });

      expect(
        screen.getByRole("button", { name: /Clear input/i }),
      ).toBeInTheDocument();
    });

    it("should render the privacy information", () => {
      renderComponent();

      expect(
        screen.getByText(/Your data stays in your browser/i),
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-table-input",
      });

      expect(container.firstChild).toHaveClass("custom-table-input");
    });

    it("should use the default maximum file size of 20 MB", () => {
      renderComponent();

      expect(
        screen.getByText(/Maximum 20 MB/),
      ).toBeInTheDocument();
    });

    it("should display a custom maximum file size", () => {
      renderComponent({ maxFileSizeMB: 5 });

      expect(
        screen.getByText(/Maximum 5 MB/),
      ).toBeInTheDocument();
    });
  });

  describe("Textarea", () => {
    it("should display the supplied value", () => {
      renderComponent({ value: MOCK_CSV });

      expect(screen.getByLabelText("Your data")).toHaveValue(MOCK_CSV);
    });

    it("should call onChange when the textarea changes", () => {
      const onChange = vi.fn();

      renderComponent({ onChange });

      fireEvent.change(screen.getByLabelText("Your data"), {
        target: { value: MOCK_CSV },
      });

      expect(onChange).toHaveBeenCalledWith(MOCK_CSV);
    });

    it("should display the textarea placeholder", () => {
      renderComponent();

      expect(screen.getByLabelText("Your data")).toHaveAttribute(
        "placeholder",
        expect.stringContaining("Name,Role,Location"),
      );
    });

    it("should disable spell checking", () => {
      renderComponent();

      expect(screen.getByLabelText("Your data")).toHaveAttribute(
        "spellcheck",
        "false",
      );
    });

    it("should clear the selected filename when textarea content changes", async () => {
      const file = new File([MOCK_CSV], "employees.csv", {
        type: "text/csv",
      });

      renderComponent();

      uploadFile(file);

      await waitFor(() => {
        expect(screen.getByText("employees.csv")).toBeInTheDocument();
      });

      fireEvent.change(screen.getByLabelText("Your data"), {
        target: { value: "Updated,Data" },
      });

      expect(screen.queryByText("employees.csv")).not.toBeInTheDocument();
    });
  });

  describe("Input format detection", () => {
    it("should detect CSV input", () => {
      renderComponent({ value: MOCK_CSV });

      expect(screen.getByText("CSV detected")).toBeInTheDocument();
    });

    it("should detect TSV input", () => {
      renderComponent({ value: MOCK_TSV });

      expect(screen.getByText("TSV detected")).toBeInTheDocument();
    });

    it("should detect HTML table input", () => {
      renderComponent({ value: MOCK_HTML });

      expect(screen.getByText("HTML detected")).toBeInTheDocument();
    });

    it("should detect pipe-separated text", () => {
      renderComponent({ value: MOCK_TEXT });

      expect(screen.getByText("Text detected")).toBeInTheDocument();
    });

    it("should not display a format badge for empty input", () => {
      renderComponent({ value: "" });

      expect(screen.queryByText(/detected$/)).not.toBeInTheDocument();
    });

    it("should not display a format badge for unknown input", () => {
      renderComponent({ value: "Just some plain text" });

      expect(screen.queryByText(/detected$/)).not.toBeInTheDocument();
    });

    it("should detect HTML tables case-insensitively", () => {
      renderComponent({
        value: "<TABLE><tr><td>Data</td></tr></TABLE>",
      });

      expect(screen.getByText("HTML detected")).toBeInTheDocument();
    });
  });

  describe("Statistics", () => {
    it("should display the correct character count", () => {
      renderComponent({ value: MOCK_CSV });

      expect(
        screen.getByText(`${MOCK_CSV.length} characters`),
      ).toBeInTheDocument();
    });

    it("should display the correct row count", () => {
      renderComponent({ value: MOCK_CSV });

      expect(screen.getByText("2 rows detected")).toBeInTheDocument();
    });

    it("should display zero characters for empty input", () => {
      renderComponent({ value: "" });

      expect(screen.getByText("0 characters")).toBeInTheDocument();
    });

    it("should display zero rows for empty input", () => {
      renderComponent({ value: "" });

      expect(screen.getByText("0 rows detected")).toBeInTheDocument();
    });

    it("should count Windows-style line endings correctly", () => {
      renderComponent({
        value: "Name,Role\r\nVivan,Developer\r\nAlex,Designer",
      });

      expect(screen.getByText("3 rows detected")).toBeInTheDocument();
    });

    it("should ignore surrounding whitespace when calculating row count", () => {
      renderComponent({
        value: "  Name,Role\nVivan,Developer  ",
      });

      expect(screen.getByText("2 rows detected")).toBeInTheDocument();
    });
  });

  describe("File input configuration", () => {
    it("should accept CSV, TSV and TXT files", () => {
      renderComponent();

      expect(getFileInput()).toHaveAttribute(
        "accept",
        ".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain",
      );
    });

    it("should trigger the file picker when Browse files is clicked", () => {
      renderComponent();

      const clickSpy = vi
        .spyOn(HTMLInputElement.prototype, "click")
        .mockImplementation(() => {});

      fireEvent.click(screen.getByRole("button", { name: /Browse files/i }));

      expect(clickSpy).toHaveBeenCalled();
    });
  });

  describe("File upload", () => {
    it("should read a CSV file and pass its content to onChange", async () => {
      const onChange = vi.fn();
      const file = new File([MOCK_CSV], "employees.csv", {
        type: "text/csv",
      });

      renderComponent({ onChange });

      uploadFile(file);

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith(MOCK_CSV);
      });
    });

    it("should read a TSV file", async () => {
      const onChange = vi.fn();
      const file = new File([MOCK_TSV], "employees.tsv", {
        type: "text/tab-separated-values",
      });

      renderComponent({ onChange });

      uploadFile(file);

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith(MOCK_TSV);
      });
    });

    it("should read a TXT file", async () => {
      const onChange = vi.fn();
      const file = new File(["Name | Role"], "employees.txt", {
        type: "text/plain",
      });

      renderComponent({ onChange });

      uploadFile(file);

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith("Name | Role");
      });
    });

    it("should display the uploaded filename", async () => {
      const file = new File([MOCK_CSV], "employees.csv", {
        type: "text/csv",
      });

      renderComponent();

      uploadFile(file);

      expect(
        await screen.findByText("employees.csv"),
      ).toBeInTheDocument();
    });

    it("should not call onChange for an unsupported file extension", () => {
      const onChange = vi.fn();
      const file = new File(["data"], "employees.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      renderComponent({ onChange });

      uploadFile(file);

      expect(onChange).not.toHaveBeenCalled();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Unsupported file format. Please upload a CSV, TSV or TXT file.",
      );
    });

    it("should reject files larger than the configured size limit", () => {
      const onChange = vi.fn();
      const file = new File(
        ["This file is too large"],
        "large.csv",
        { type: "text/csv" },
      );

      renderComponent({
        onChange,
        maxFileSizeMB: 0.000001,
      });

      uploadFile(file);

      expect(onChange).not.toHaveBeenCalled();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "File size exceeds the 0.000001 MB limit.",
      );
    });

    it("should clear the previous file error before processing a new valid file", async () => {
      const file = new File([MOCK_CSV], "employees.csv", {
        type: "text/csv",
      });

      renderComponent();

      const invalidFile = new File(["data"], "employees.xlsx");

      uploadFile(invalidFile);

      expect(screen.getByRole("alert")).toBeInTheDocument();

      uploadFile(file);

      await waitFor(() => {
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      });
    });

    it("should do nothing when no file is selected", () => {
      const onChange = vi.fn();

      renderComponent({ onChange });

      fireEvent.change(getFileInput(), {
        target: { files: [] },
      });

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("Load sample data", () => {
    it("should load the built-in sample data", () => {
      const onChange = vi.fn();

      renderComponent({ onChange });

      fireEvent.click(
        screen.getByRole("button", { name: /Load sample data/i }),
      );

      expect(onChange).toHaveBeenCalledWith(
        "Name,Role,Location,Experience\n" +
          "Vivan,Developer,Gandhinagar,2\n" +
          "Alex,Designer,London,3\n" +
          "Sam,Engineer,Toronto,4",
      );
    });

    it("should call onLoadSample after loading sample data", () => {
      const onLoadSample = vi.fn();

      renderComponent({ onLoadSample });

      fireEvent.click(
        screen.getByRole("button", { name: /Load sample data/i }),
      );

      expect(onLoadSample).toHaveBeenCalledTimes(1);
    });

    it("should clear the previous file error when loading sample data", () => {
      renderComponent();

      uploadFile(new File(["data"], "invalid.xlsx"));

      expect(screen.getByRole("alert")).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Load sample data/i }),
      );

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("Clear input", () => {
    it("should call onChange with an empty string", () => {
      const onChange = vi.fn();

      renderComponent({
        value: MOCK_CSV,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Clear input/i }),
      );

      expect(onChange).toHaveBeenCalledWith("");
    });

    it("should call onClear when provided", () => {
      const onClear = vi.fn();

      renderComponent({
        value: MOCK_CSV,
        onClear,
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Clear input/i }),
      );

      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("should not fail when onClear is omitted", () => {
      renderComponent({ value: MOCK_CSV });

      expect(() => {
        fireEvent.click(
          screen.getByRole("button", { name: /Clear input/i }),
        );
      }).not.toThrow();
    });

    it("should clear the uploaded filename", async () => {
      const file = new File([MOCK_CSV], "employees.csv", {
        type: "text/csv",
      });

      renderComponent({ value: MOCK_CSV });

      uploadFile(file);

      expect(
        await screen.findByText("employees.csv"),
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Clear input/i }),
      );

      expect(screen.queryByText("employees.csv")).not.toBeInTheDocument();
    });

    it("should disable Clear input when value is empty", () => {
      renderComponent({ value: "" });

      expect(
        screen.getByRole("button", { name: /Clear input/i }),
      ).toBeDisabled();
    });

    it("should enable Clear input when value is present", () => {
      renderComponent({ value: MOCK_CSV });

      expect(
        screen.getByRole("button", { name: /Clear input/i }),
      ).toBeEnabled();
    });
  });

  describe("Disabled state", () => {
    it("should disable the textarea", () => {
      renderComponent({ disabled: true });

      expect(screen.getByLabelText("Your data")).toBeDisabled();
    });

    it("should disable the file input", () => {
      renderComponent({ disabled: true });

      expect(getFileInput()).toBeDisabled();
    });

    it("should disable Browse files", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByRole("button", { name: /Browse files/i }),
      ).toBeDisabled();
    });

    it("should disable Load sample data", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByRole("button", { name: /Load sample data/i }),
      ).toBeDisabled();
    });

    it("should disable Clear input", () => {
      renderComponent({
        disabled: true,
        value: MOCK_CSV,
      });

      expect(
        screen.getByRole("button", { name: /Clear input/i }),
      ).toBeDisabled();
    });

    it("should not load sample data when disabled", () => {
      const onChange = vi.fn();

      renderComponent({
        disabled: true,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Load sample data/i }),
      );

      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
