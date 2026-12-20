
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SectionEditor from "@/features/readme-builder/components/section-editor";
import type { ReadmeSection } from "@/config/readme-sections";

const createSection = (
  overrides: Partial<ReadmeSection> = {},
): ReadmeSection =>
  ({
    id: "installation",
    title: "Installation",
    description: "How to install the project",
    required: false,
    ...overrides,
  }) as ReadmeSection;

const defaultContent = "# Installation\nRun npm install";

describe("SectionEditor", () => {
  it("renders section title and description", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Installation")).toBeInTheDocument();
    expect(
      screen.getByText("How to install the project"),
    ).toBeInTheDocument();
  });

  it("renders the required badge for required sections", () => {
    render(
      <SectionEditor
        section={createSection({ required: true })}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("does not render the required badge for optional sections", () => {
    render(
      <SectionEditor
        section={createSection({ required: false })}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(screen.queryByText("Required")).not.toBeInTheDocument();
  });

  it("renders the Markdown textarea with the provided content", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    const textarea = screen.getByRole("textbox", {
      name: "MARKDOWN CONTENT",
    });

    expect(textarea).toHaveValue(defaultContent);
    expect(textarea).toHaveAttribute(
      "placeholder",
      "Write your installation content...",
    );
  });

  it("calls onChange when Markdown content changes", () => {
    const onChange = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={onChange}
      />,
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
      { target: { value: "# Updated Installation" } },
    );

    expect(onChange).toHaveBeenCalledWith("# Updated Installation");
  });

  it("displays the correct line count", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={"Line one\nLine two\nLine three"}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/3 lines/)).toBeInTheDocument();
  });

  it("displays the correct word count", () => {
    render(
      <SectionEditor
        section={createSection()}
        content="Install the project using npm"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/6 words/)).toBeInTheDocument();
  });

  it("displays zero words for empty content", () => {
    render(
      <SectionEditor
        section={createSection()}
        content=""
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/0 words/)).toBeInTheDocument();
  });

  it("displays zero words for whitespace-only content", () => {
    render(
      <SectionEditor
        section={createSection()}
        content="   \n   "
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/0 words/)).toBeInTheDocument();
  });

  it("calculates textarea rows based on line count", () => {
    const content = "Line 1\nLine 2\nLine 3";

    render(
      <SectionEditor
        section={createSection()}
        content={content}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
    ).toHaveAttribute("rows", "5");
  });

  it("limits textarea rows to a maximum of 18", () => {
    const content = Array.from(
      { length: 30 },
      (_, index) => `Line ${index + 1}`,
    ).join("\n");

    render(
      <SectionEditor
        section={createSection()}
        content={content}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
    ).toHaveAttribute("rows", "18");
  });

  it("collapses the section when the collapse button is clicked", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Collapse section" }));

    expect(
      screen.queryByRole("textbox", { name: "MARKDOWN CONTENT" }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Expand section" }),
    ).toBeInTheDocument();
  });

  it("expands the section again when the expand button is clicked", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Collapse section" }));
    fireEvent.click(screen.getByRole("button", { name: "Expand section" }));

    expect(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
    ).toBeInTheDocument();
  });

  it("calls onMoveUp with the section ID", () => {
    const onMoveUp = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        onMoveUp={onMoveUp}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Move Installation up" }),
    );

    expect(onMoveUp).toHaveBeenCalledWith("installation");
  });

  it("calls onMoveDown with the section ID", () => {
    const onMoveDown = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        onMoveDown={onMoveDown}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Move Installation down" }),
    );

    expect(onMoveDown).toHaveBeenCalledWith("installation");
  });

  it("disables move buttons when callbacks are not provided", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Move Installation up" }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Move Installation down" }),
    ).toBeDisabled();
  });

  it("calls onReset with the section ID", () => {
    const onReset = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        onReset={onReset}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset content" }));

    expect(onReset).toHaveBeenCalledWith("installation");
  });

  it("does not render reset button when onReset is not provided", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Reset content" }),
    ).not.toBeInTheDocument();
  });

  it("calls onRemove with the section ID", () => {
    const onRemove = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        onRemove={onRemove}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Installation" }),
    );

    expect(onRemove).toHaveBeenCalledWith("installation");
  });

  it("does not allow removing required sections", () => {
    const onRemove = vi.fn();

    render(
      <SectionEditor
        section={createSection({ required: true })}
        content={defaultContent}
        onChange={vi.fn()}
        onRemove={onRemove}
      />,
    );

    const removeButton = screen.getByRole("button", {
      name: "Remove Installation",
    });

    expect(removeButton).toBeDisabled();

    fireEvent.click(removeButton);

    expect(onRemove).not.toHaveBeenCalled();
  });

  it("does not render remove button when onRemove is not provided", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Remove Installation" }),
    ).not.toBeInTheDocument();
  });

  it("disables editing and actions when disabled is true", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        onReset={vi.fn()}
        onRemove={vi.fn()}
        onMoveUp={vi.fn()}
        onMoveDown={vi.fn()}
        disabled
      />,
    );

    expect(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
    ).toBeDisabled();

    expect(screen.getByRole("button", { name: "Reset content" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Installation up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Installation down" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove Installation" })).toBeDisabled();
  });

  it("does not call onChange when the textarea is disabled", () => {
    const onChange = vi.fn();

    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={onChange}
        disabled
      />,
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "MARKDOWN CONTENT" }),
      { target: { value: "Updated content" } },
    );

    expect(onChange).not.toHaveBeenCalled();
  });

  it("applies the supplied custom className", () => {
    const { container } = render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
        className="custom-section"
      />,
    );

    expect(container.firstChild).toHaveClass("custom-section");
  });

  it("displays Markdown supported indicator", () => {
    render(
      <SectionEditor
        section={createSection()}
        content={defaultContent}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Markdown supported")).toBeInTheDocument();
  });
});
