
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DiagramEditor from "@/features/mermaid-editor/components/diagram-editor";

describe("DiagramEditor", () => {
  const defaultValue = "flowchart TD\n  A[Start] --> B[End]";

  const defaultProps = {
    value: defaultValue,
    onChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the diagram editor", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(screen.getByText("Diagram Editor")).toBeInTheDocument();
    expect(screen.getByText("Mermaid syntax")).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      })
    ).toBeInTheDocument();
  });

  it("renders the provided Mermaid code", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(
      screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      })
    ).toHaveValue(defaultValue);
  });

  it("displays the correct line count", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(screen.getByText("2 lines")).toBeInTheDocument();
  });

  it("displays the correct character count", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(
      screen.getByText(`${defaultValue.length} characters`)
    ).toBeInTheDocument();
  });

  it("displays one line for empty input", () => {
    render(<DiagramEditor {...defaultProps} value="" />);

    expect(screen.getByText("1 lines")).toBeInTheDocument();
  });

  it("calls onChange when the code is edited", () => {
    const onChange = vi.fn();

    render(
      <DiagramEditor
        value={defaultValue}
        onChange={onChange}
      />
    );

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      }),
      {
        target: { value: "flowchart LR\nA --> B" },
      }
    );

    expect(onChange).toHaveBeenCalledWith("flowchart LR\nA --> B");
  });

  it("copies diagram code to clipboard", async () => {
    const clipboardWrite = vi.mocked(navigator.clipboard.writeText);

    render(<DiagramEditor {...defaultProps} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Copy diagram code",
      })
    );

    await waitFor(() => {
      expect(clipboardWrite).toHaveBeenCalledWith(defaultValue);
    });

    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("resets the copied indicator after two seconds", async () => {
    render(<DiagramEditor {...defaultProps} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Copy diagram code",
      })
    );

    await waitFor(() => {
      expect(screen.getByText("Copied")).toBeInTheDocument();
    });

    vi.advanceTimersByTime(2000);

    expect(screen.getByText("Copy")).toBeInTheDocument();
  });

  it("does not show copied state when clipboard writing fails", async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValueOnce(
      new Error("Clipboard unavailable")
    );

    render(<DiagramEditor {...defaultProps} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Copy diagram code",
      })
    );

    await waitFor(() => {
      expect(screen.getByText("Copy")).toBeInTheDocument();
    });
  });

  it("disables copy button when the editor is empty", () => {
    render(<DiagramEditor {...defaultProps} value="" />);

    expect(
      screen.getByRole("button", { name: "Copy diagram code" })
    ).toBeDisabled();
  });

  it("calls onReset when reset button is clicked", () => {
    const onReset = vi.fn();

    render(
      <DiagramEditor
        {...defaultProps}
        onReset={onReset}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Reset diagram" })
    );

    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("does not render reset button when onReset is not provided", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(
      screen.queryByRole("button", { name: "Reset diagram" })
    ).not.toBeInTheDocument();
  });

  it("disables reset button when code is empty", () => {
    render(
      <DiagramEditor
        {...defaultProps}
        value=""
        onReset={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "Reset diagram" })
    ).toBeDisabled();
  });

  it("toggles fullscreen mode", () => {
    render(<DiagramEditor {...defaultProps} />);

    const editor = screen.getByLabelText("Mermaid diagram code editor");

    expect(editor.className).toContain("relative");

    fireEvent.click(
      screen.getByRole("button", { name: "Fullscreen" })
    );

    expect(editor.className).toContain("fixed");
    expect(
      screen.getByRole("button", { name: "Exit fullscreen" })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Exit fullscreen" })
    );

    expect(editor.className).toContain("relative");
    expect(
      screen.getByRole("button", { name: "Fullscreen" })
    ).toBeInTheDocument();
  });

  it("inserts two spaces when Tab is pressed", () => {
    const onChange = vi.fn();

    render(
      <DiagramEditor
        value="flowchart TD"
        onChange={onChange}
      />
    );

    const textarea = screen.getByRole("textbox", {
      name: "Mermaid diagram source code",
    });

    Object.defineProperty(textarea, "selectionStart", {
      configurable: true,
      value: 5,
    });

    Object.defineProperty(textarea, "selectionEnd", {
      configurable: true,
      value: 5,
    });

    fireEvent.keyDown(textarea, { key: "Tab" });

    expect(onChange).toHaveBeenCalledWith("flowc  hart TD");
  });

  it("prevents the browser save dialog on Ctrl+S", () => {
    render(<DiagramEditor {...defaultProps} />);

    const textarea = screen.getByRole("textbox", {
      name: "Mermaid diagram source code",
    });

    const event = new KeyboardEvent("keydown", {
      key: "s",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });

    textarea.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it("prevents the browser save dialog on Cmd+S", () => {
    render(<DiagramEditor {...defaultProps} />);

    const textarea = screen.getByRole("textbox", {
      name: "Mermaid diagram source code",
    });

    const event = new KeyboardEvent("keydown", {
      key: "s",
      metaKey: true,
      bubbles: true,
      cancelable: true,
    });

    textarea.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it("supports read-only mode", () => {
    render(
      <DiagramEditor
        {...defaultProps}
        readOnly
      />
    );

    expect(
      screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      })
    ).toHaveAttribute("readonly");
  });

  it("supports disabled mode", () => {
    render(
      <DiagramEditor
        {...defaultProps}
        disabled
      />
    );

    expect(
      screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Copy diagram code" })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Reset diagram" })
    ).not.toBeInTheDocument();
  });

  it("uses the custom placeholder", () => {
    render(
      <DiagramEditor
        {...defaultProps}
        value=""
        placeholder="Enter your flowchart..."
      />
    );

    expect(
      screen.getByPlaceholderText("Enter your flowchart...")
    ).toBeInTheDocument();
  });

  it("renders the default placeholder", () => {
    render(<DiagramEditor {...defaultProps} value="" />);

    expect(
      screen.getByPlaceholderText(
        "Write your Mermaid diagram code here..."
      )
    ).toBeInTheDocument();
  });

  it("renders the browser-based editor indicator", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(screen.getByText("Browser-based editor")).toBeInTheDocument();
  });

  it("renders the Mermaid footer label", () => {
    render(<DiagramEditor {...defaultProps} />);

    expect(screen.getByText("Mermaid")).toBeInTheDocument();
  });

  it("renders the correct number of line numbers", () => {
    render(
      <DiagramEditor
        {...defaultProps}
        value={"A\nB\nC\nD"}
      />
    );

    expect(screen.getByText("4 lines")).toBeInTheDocument();

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("does not call onChange when only fullscreen is toggled", () => {
    const onChange = vi.fn();

    render(
      <DiagramEditor
        value={defaultValue}
        onChange={onChange}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Fullscreen" })
    );

    expect(onChange).not.toHaveBeenCalled();
  });
});
