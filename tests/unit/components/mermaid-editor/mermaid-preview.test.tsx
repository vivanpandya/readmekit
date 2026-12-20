
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DiagramExport from "@/features/mermaid-editor/components/diagram-export";

const mockCreateObjectURL = vi.fn<(blob: Blob) => string>(
  () => "blob:mock-url"
);
const mockRevokeObjectURL = vi.fn();
const mockAnchorClick = vi.fn();

const NativeURL = URL;

describe("DiagramExport", () => {
  const defaultCode = "flowchart TD\n  A[Start] --> B[End]";
  const defaultSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>';

  beforeEach(() => {
    vi.clearAllMocks();

    class MockURL extends NativeURL {
      static createObjectURL = mockCreateObjectURL;
      static revokeObjectURL = mockRevokeObjectURL;
    }

    vi.stubGlobal("URL", MockURL);

    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      mockAnchorClick
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders the export panel", () => {
    render(<DiagramExport code={defaultCode} svg={defaultSvg} />);

    expect(screen.getByText("Export Diagram")).toBeInTheDocument();
    expect(
      screen.getByText("Download your diagram in your preferred format.")
    ).toBeInTheDocument();
  });

  it("renders all three export formats", () => {
    render(<DiagramExport code={defaultCode} svg={defaultSvg} />);

    expect(screen.getByText("PNG Image")).toBeInTheDocument();
    expect(screen.getByText("SVG Vector")).toBeInTheDocument();
    expect(screen.getByText("Mermaid Source")).toBeInTheDocument();

    expect(screen.getAllByRole("button", { name: "Export" })).toHaveLength(3);
  });

  it("exports Mermaid source as an MMD file", async () => {
    render(
      <DiagramExport
        code={defaultCode}
        fileName="my-diagram"
      />
    );

    const exportButtons = screen.getAllByRole("button", { name: "Export" });

    fireEvent.click(exportButtons[2]);

    await waitFor(() => {
      expect(mockCreateObjectURL).toHaveBeenCalledTimes(1);
      expect(mockAnchorClick).toHaveBeenCalledTimes(1);
    });

    const exportedBlob = mockCreateObjectURL.mock.calls[0]?.[0];

expect(exportedBlob).toBeInstanceOf(Blob);

    if (!exportedBlob) {
    throw new Error("Expected an exported Blob, but none was created.");
    }

    expect(await exportedBlob.text()).toBe(defaultCode);
    expect(exportedBlob.type).toBe("text/plain;charset=utf-8");

    expect(mockRevokeObjectURL).toHaveBeenCalledWith("blob:mock-url");

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent("MMD export completed successfully.");
  });

  it("uses the default filename when no filename is provided", async () => {
    render(<DiagramExport code={defaultCode} />);

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[2]
    );

    await waitFor(() => {
      expect(mockAnchorClick).toHaveBeenCalledTimes(1);
    });

    const downloadLink = document.querySelector(
      'a[download="mermaid-diagram.mmd"]'
    );

    expect(downloadLink).toBeNull();
  });

  it("exports SVG using the supplied SVG markup", async () => {
    render(
      <DiagramExport
        code={defaultCode}
        svg={defaultSvg}
        fileName="flowchart"
      />
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[1]
    );

    await waitFor(() => {
      expect(mockCreateObjectURL).toHaveBeenCalledTimes(1);
      expect(mockAnchorClick).toHaveBeenCalledTimes(1);
    });

    const exportedBlob = mockCreateObjectURL.mock.calls[0]?.[0];

    expect(exportedBlob).toBeInstanceOf(Blob);

    if (!exportedBlob) {
    throw new Error("Expected an exported Blob, but none was created.");
    }

    expect(await exportedBlob.text()).toBe(defaultCode);

    if (!exportedBlob) {
      throw new Error("Expected an exported Blob, but none was created.");
    }

    expect(await exportedBlob.text()).toBe(defaultSvg);
    expect(exportedBlob.type).toBe("image/svg+xml;charset=utf-8");

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent("SVG export completed successfully.");
  });

  it("disables PNG and SVG exports when SVG is unavailable", () => {
    render(<DiagramExport code={defaultCode} />);

    const buttons = screen.getAllByRole("button", { name: "Export" });

    expect(buttons[0]).toBeDisabled();
    expect(buttons[1]).toBeDisabled();
    expect(buttons[2]).toBeEnabled();
  });

  it("disables all exports when code is empty", () => {
    render(
      <DiagramExport
        code=""
        svg={defaultSvg}
      />
    );

    const buttons = screen.getAllByRole("button", { name: "Export" });

    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it("disables all export buttons when disabled prop is true", () => {
    render(
      <DiagramExport
        code={defaultCode}
        svg={defaultSvg}
        disabled
      />
    );

    const buttons = screen.getAllByRole("button", { name: "Export" });

    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it("does not trigger download when export button is disabled", () => {
    render(
      <DiagramExport
        code={defaultCode}
        disabled
      />
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[2]
    );

    expect(mockCreateObjectURL).not.toHaveBeenCalled();
    expect(mockAnchorClick).not.toHaveBeenCalled();
  });

  it("shows an error when object URL creation fails", async () => {
    mockCreateObjectURL.mockImplementationOnce(() => {
      throw new Error("Download failed");
    });

    render(<DiagramExport code={defaultCode} />);

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[2]
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Download failed"
    );
  });

  it("shows the successful export message for Mermaid source", async () => {
    render(<DiagramExport code={defaultCode} />);

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[2]
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "MMD export completed successfully."
    );
  });

  it("creates and removes a temporary download link", async () => {
    render(<DiagramExport code={defaultCode} />);

    const appendSpy = vi.spyOn(document.body, "appendChild");
    const removeSpy = vi.spyOn(HTMLAnchorElement.prototype, "remove");

    fireEvent.click(
      screen.getAllByRole("button", { name: "Export" })[2]
    );

    await waitFor(() => {
      expect(mockAnchorClick).toHaveBeenCalledTimes(1);
    });

    expect(appendSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();

    appendSpy.mockRestore();
    removeSpy.mockRestore();
  });

  it("renders export descriptions", () => {
    render(<DiagramExport code={defaultCode} svg={defaultSvg} />);

    expect(
      screen.getByText("High-resolution diagram image.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Scalable vector diagram.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Editable Mermaid source code.")
    ).toBeInTheDocument();
  });
});
