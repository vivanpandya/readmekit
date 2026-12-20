
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import DiagramEditor from "../../../../src/features/mermaid-editor/components/diagram-editor";

const mockClipboardWriteText = vi.fn();

Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: {
    writeText: mockClipboardWriteText,
  },
});

const sampleDiagram = `flowchart TD
  A[Start] --> B[Process]
  B --> C[End]`;

describe("DiagramEditor Controls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockClipboardWriteText.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
  });

  describe("Copy control", () => {
    it("renders the copy button", () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      expect(
        screen.getByRole("button", { name: "Copy diagram code" })
      ).toBeInTheDocument();
    });

    it("copies diagram code to clipboard", async () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Copy diagram code" })
      );

      await waitFor(() => {
        expect(mockClipboardWriteText).toHaveBeenCalledWith(sampleDiagram);
      });
    });

    it("shows Copied after successful copy", async () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Copy diagram code" })
      );

      expect(await screen.findByText("Copied")).toBeInTheDocument();
    });

    it("disables copy when diagram is empty", () => {
      render(<DiagramEditor value="" onChange={vi.fn()} />);

      expect(
        screen.getByRole("button", { name: "Copy diagram code" })
      ).toBeDisabled();
    });

    it("disables copy when editor is disabled", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          disabled
        />
      );

      expect(
        screen.getByRole("button", { name: "Copy diagram code" })
      ).toBeDisabled();
    });

    it("does not show Copied when clipboard operation fails", async () => {
      mockClipboardWriteText.mockRejectedValueOnce(
        new Error("Clipboard unavailable")
      );

      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Copy diagram code" })
      );

      await waitFor(() => {
        expect(screen.queryByText("Copied")).not.toBeInTheDocument();
      });
    });
  });

  describe("Reset control", () => {
    it("renders reset button when onReset is provided", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      );

      expect(
        screen.getByRole("button", { name: "Reset diagram" })
      ).toBeInTheDocument();
    });

    it("calls onReset when reset is clicked", () => {
      const onReset = vi.fn();

      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          onReset={onReset}
        />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Reset diagram" })
      );

      expect(onReset).toHaveBeenCalledTimes(1);
    });

    it("does not render reset button when onReset is omitted", () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      expect(
        screen.queryByRole("button", { name: "Reset diagram" })
      ).not.toBeInTheDocument();
    });

    it("disables reset when diagram is empty", () => {
      render(
        <DiagramEditor
          value=""
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      );

      expect(
        screen.getByRole("button", { name: "Reset diagram" })
      ).toBeDisabled();
    });

    it("disables reset when editor is disabled", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          onReset={vi.fn()}
          disabled
        />
      );

      expect(
        screen.getByRole("button", { name: "Reset diagram" })
      ).toBeDisabled();
    });
  });

  describe("Fullscreen control", () => {
    it("renders fullscreen button", () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      expect(
        screen.getByRole("button", { name: "Fullscreen" })
      ).toBeInTheDocument();
    });

    it("enters fullscreen when clicked", () => {
      const { container } = render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Fullscreen" })
      );

      expect(
        screen.getByRole("button", { name: "Exit fullscreen" })
      ).toBeInTheDocument();

      expect(container.querySelector("section")).toHaveClass("fixed");
    });

    it("exits fullscreen when clicked again", () => {
      const { container } = render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Fullscreen" })
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Exit fullscreen" })
      );

      expect(
        screen.getByRole("button", { name: "Fullscreen" })
      ).toBeInTheDocument();

      expect(container.querySelector("section")).toHaveClass("relative");
    });

    it("allows fullscreen toggle even when editor is disabled", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          disabled
        />
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Fullscreen" })
      );

      expect(
        screen.getByRole("button", { name: "Exit fullscreen" })
      ).toBeInTheDocument();
    });
  });

  describe("Keyboard controls", () => {
    it("inserts two spaces when Tab is pressed", () => {
      const onChange = vi.fn();

      render(
        <DiagramEditor value="flowchart TD" onChange={onChange} />
      );

      const textarea = screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      });

      fireEvent.keyDown(textarea, { key: "Tab" });

      expect(onChange).toHaveBeenCalledWith("  ");
    });

    it("prevents browser save shortcut with Ctrl+S", () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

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

    it("prevents browser save shortcut with Cmd+S", () => {
      render(
        <DiagramEditor value={sampleDiagram} onChange={vi.fn()} />
      );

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
  });

  describe("Editor states", () => {
    it("disables textarea when disabled is true", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          disabled
        />
      );

      expect(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        })
      ).toBeDisabled();
    });

    it("makes textarea read-only when readOnly is true", () => {
      render(
        <DiagramEditor
          value={sampleDiagram}
          onChange={vi.fn()}
          readOnly
        />
      );

      expect(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        })
      ).toHaveAttribute("readonly");
    });

    it("uses custom placeholder", () => {
      render(
        <DiagramEditor
          value=""
          onChange={vi.fn()}
          placeholder="Enter diagram..."
        />
      );

      expect(
        screen.getByPlaceholderText("Enter diagram...")
      ).toBeInTheDocument();
    });
  });
});
