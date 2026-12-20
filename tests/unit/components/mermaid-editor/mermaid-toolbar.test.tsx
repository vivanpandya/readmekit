
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EditorToolbar, {
  type ToolbarAction,
} from "@/components/editor/editor-toolbar";

describe("EditorToolbar", () => {
  it("renders all formatting actions", () => {
    const onAction = vi.fn();

    render(<EditorToolbar onAction={onAction} />);

    const actions = [
      "Bold",
      "Italic",
      "Heading 1",
      "Heading 2",
      "Heading 3",
      "Link",
      "Image",
      "Inline Code",
      "Code Block",
      "Bullet List",
      "Numbered List",
      "Task List",
      "Blockquote",
      "Horizontal Rule",
      "Table",
    ];

    actions.forEach((action) => {
      expect(
        screen.getByRole("button", { name: action })
      ).toBeInTheDocument();
    });
  });

  it("calls onAction with the correct action", () => {
    const onAction = vi.fn();

    render(<EditorToolbar onAction={onAction} />);

    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    fireEvent.click(screen.getByRole("button", { name: "Italic" }));
    fireEvent.click(screen.getByRole("button", { name: "Heading 1" }));

    expect(onAction).toHaveBeenNthCalledWith(1, "bold");
    expect(onAction).toHaveBeenNthCalledWith(2, "italic");
    expect(onAction).toHaveBeenNthCalledWith(3, "heading1");
  });

  it("supports all formatting actions", () => {
    const onAction = vi.fn();

    render(<EditorToolbar onAction={onAction} />);

    const actions: ToolbarAction[] = [
      "bold",
      "italic",
      "heading1",
      "heading2",
      "heading3",
      "link",
      "image",
      "inlineCode",
      "codeBlock",
      "unorderedList",
      "orderedList",
      "taskList",
      "quote",
      "horizontalRule",
      "table",
    ];

    const labels = [
      "Bold",
      "Italic",
      "Heading 1",
      "Heading 2",
      "Heading 3",
      "Link",
      "Image",
      "Inline Code",
      "Code Block",
      "Bullet List",
      "Numbered List",
      "Task List",
      "Blockquote",
      "Horizontal Rule",
      "Table",
    ];

    labels.forEach((label) => {
      fireEvent.click(screen.getByRole("button", { name: label }));
    });

    expect(onAction).toHaveBeenCalledTimes(actions.length);

    actions.forEach((action, index) => {
      expect(onAction).toHaveBeenNthCalledWith(index + 1, action);
    });
  });

  it("renders keyboard shortcuts", () => {
    const onAction = vi.fn();

    render(<EditorToolbar onAction={onAction} />);

    expect(
      screen.getByTitle("Bold (Ctrl+B)")
    ).toBeInTheDocument();

    expect(
      screen.getByTitle("Italic (Ctrl+I)")
    ).toBeInTheDocument();
  });

  it("renders undo and redo when callbacks are provided", () => {
    const onAction = vi.fn();
    const onUndo = vi.fn();
    const onRedo = vi.fn();

    render(
      <EditorToolbar
        onAction={onAction}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    fireEvent.click(screen.getByRole("button", { name: "Redo" }));

    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(onRedo).toHaveBeenCalledTimes(1);
  });

  it("does not render undo and redo when callbacks are absent", () => {
    render(<EditorToolbar onAction={vi.fn()} />);

    expect(
      screen.queryByRole("button", { name: "Undo" })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Redo" })
    ).not.toBeInTheDocument();
  });

  it("handles copy functionality", () => {
    const onCopy = vi.fn();

    render(
      <EditorToolbar
        onAction={vi.fn()}
        onCopy={onCopy}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Copy Markdown" })
    );

    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it("shows copied state", () => {
    render(
      <EditorToolbar
        onAction={vi.fn()}
        onCopy={vi.fn()}
        copied
      />
    );

    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("switches between Write and Preview tabs", () => {
    const onTabChange = vi.fn();

    render(
      <EditorToolbar
        onAction={vi.fn()}
        onTabChange={onTabChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Write/i }));
    fireEvent.click(screen.getByRole("button", { name: /Preview/i }));

    expect(onTabChange).toHaveBeenNthCalledWith(1, "edit");
    expect(onTabChange).toHaveBeenNthCalledWith(2, "preview");
  });

  it("applies the active tab styling", () => {
    const { rerender } = render(
      <EditorToolbar
        onAction={vi.fn()}
        activeTab="edit"
      />
    );

    const writeButton = screen.getByRole("button", { name: /Write/i });

    expect(writeButton.className).toContain("border-primary");

    rerender(
      <EditorToolbar
        onAction={vi.fn()}
        activeTab="preview"
      />
    );

    expect(
      screen.getByRole("button", { name: /Preview/i }).className
    ).toContain("border-primary");
  });

  it("disables formatting actions when disabled is true", () => {
    render(
      <EditorToolbar
        onAction={vi.fn()}
        disabled
      />
    );

    const boldButton = screen.getByRole("button", { name: "Bold" });

    expect(boldButton).toBeDisabled();
  });

  it("disables undo, redo and copy controls", () => {
    render(
      <EditorToolbar
        onAction={vi.fn()}
        onUndo={vi.fn()}
        onRedo={vi.fn()}
        onCopy={vi.fn()}
        disabled
      />
    );

    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Redo" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Copy Markdown" })
    ).toBeDisabled();
  });

  it("applies a custom className", () => {
    const { container } = render(
      <EditorToolbar
        onAction={vi.fn()}
        className="custom-toolbar"
      />
    );

    expect(container.firstChild).toHaveClass("custom-toolbar");
  });

  it("renders Markdown indicator", () => {
    render(<EditorToolbar onAction={vi.fn()} />);

    expect(screen.getByText("Markdown")).toBeInTheDocument();
  });
});
