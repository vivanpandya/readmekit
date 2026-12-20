
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AlignmentControls, {
  type ColumnAlignment,
} from "@/features/table-generator/components/alignment-controls";

describe("AlignmentControls", () => {
  const renderComponent = ({
    columnCount = 3,
    alignments = ["left", "center", "right"] as ColumnAlignment[],
    onChange = vi.fn(),
    disabled = false,
    className = "",
  }: {
    columnCount?: number;
    alignments?: ColumnAlignment[];
    onChange?: (alignments: ColumnAlignment[]) => void;
    disabled?: boolean;
    className?: string;
  } = {}) => {
    return {
      ...render(
        <AlignmentControls
          columnCount={columnCount}
          alignments={alignments}
          onChange={onChange}
          disabled={disabled}
          className={className}
        />,
      ),
      onChange,
    };
  };

  describe("Rendering", () => {
    it("should render the Column Alignment heading", () => {
      renderComponent();

      expect(screen.getByText("Column Alignment")).toBeInTheDocument();
    });

    it("should render the component description", () => {
      renderComponent();

      expect(
        screen.getByText(
          "Customize the alignment of each table column.",
        ),
      ).toBeInTheDocument();
    });

    it("should render the Apply alignment to all columns section", () => {
      renderComponent();

      expect(
        screen.getByText("Apply alignment to all columns"),
      ).toBeInTheDocument();
    });

    it("should render the Individual column alignment section", () => {
      renderComponent();

      expect(
        screen.getByText("Individual column alignment"),
      ).toBeInTheDocument();
    });

    it("should render all three apply-to-all options", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: "Left" }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: "Center" }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: "Right" }),
      ).toBeInTheDocument();
    });

    it("should display the correct column count", () => {
      renderComponent({ columnCount: 4 });

      expect(screen.getByText("4 columns")).toBeInTheDocument();
    });

    it("should render the correct number of individual columns", () => {
      renderComponent({ columnCount: 5 });

      for (let index = 1; index <= 5; index++) {
        expect(screen.getByText(`Column ${index}`)).toBeInTheDocument();
      }
    });

    it("should render the Markdown alignment information", () => {
      renderComponent();

      expect(
        screen.getByText(/Markdown alignment:/),
      ).toBeInTheDocument();
    });

    it("should render the Reset button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: "Reset" }),
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-alignment-controls",
      });

      expect(container.firstChild).toHaveClass(
        "custom-alignment-controls",
      );
    });
  });

  describe("Zero and negative columns", () => {
    it("should render nothing when columnCount is zero", () => {
      const { container } = renderComponent({ columnCount: 0 });

      expect(container.firstChild).toBeNull();
    });

    it("should render nothing when columnCount is negative", () => {
      const { container } = renderComponent({ columnCount: -1 });

      expect(container.firstChild).toBeNull();
    });

    it("should not call onChange when columnCount is zero", () => {
      const onChange = vi.fn();

      renderComponent({ columnCount: 0, onChange });

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("Individual column alignment", () => {
    it("should display the current alignment of each column", () => {
      renderComponent({
        alignments: ["left", "center", "right"],
      });

      expect(screen.getByText("Left aligned")).toBeInTheDocument();
      expect(screen.getByText("Center aligned")).toBeInTheDocument();
      expect(screen.getByText("Right aligned")).toBeInTheDocument();
    });

    it("should mark the current alignment button as pressed", () => {
      renderComponent({
        columnCount: 1,
        alignments: ["center"],
      });

      expect(
        screen.getByRole("button", {
          name: "Center alignment for column 1",
        }),
      ).toHaveAttribute("aria-pressed", "true");

      expect(
        screen.getByRole("button", {
          name: "Left alignment for column 1",
        }),
      ).toHaveAttribute("aria-pressed", "false");
    });

    it("should update the first column to center alignment", () => {
      const onChange = vi.fn();

      renderComponent({
        alignments: ["left", "center", "right"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Center alignment for column 1",
        }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "center",
        "center",
        "right",
      ]);
    });

    it("should update the second column to right alignment", () => {
      const onChange = vi.fn();

      renderComponent({
        alignments: ["left", "center", "right"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Right alignment for column 2",
        }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "left",
        "right",
        "right",
      ]);
    });

    it("should update the third column to left alignment", () => {
      const onChange = vi.fn();

      renderComponent({
        alignments: ["left", "center", "right"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Left alignment for column 3",
        }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "left",
        "center",
        "left",
      ]);
    });

    it("should preserve the alignment of other columns", () => {
      const onChange = vi.fn();

      renderComponent({
        alignments: ["right", "left", "center"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Center alignment for column 2",
        }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "right",
        "center",
        "center",
      ]);
    });

    it("should default missing alignments to left", () => {
      renderComponent({
        columnCount: 3,
        alignments: ["center"],
      });

      expect(screen.getByText("Center aligned")).toBeInTheDocument();

      expect(
        screen.getAllByText("Left aligned"),
      ).toHaveLength(2);
    });

    it("should support an empty alignments array", () => {
      renderComponent({
        columnCount: 2,
        alignments: [],
      });

      expect(screen.getAllByText("Left aligned")).toHaveLength(2);
    });

    it("should create a complete alignment array when updating a missing column", () => {
      const onChange = vi.fn();

      renderComponent({
        columnCount: 3,
        alignments: ["center"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Right alignment for column 3",
        }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "center",
        "left",
        "right",
      ]);
    });
  });

  describe("Apply alignment to all columns", () => {
    it.each([
      ["Left", "left"],
      ["Center", "center"],
      ["Right", "right"],
    ] as const)(
      "should apply %s alignment to every column",
      (label, alignment) => {
        const onChange = vi.fn();

        renderComponent({
          columnCount: 4,
          alignments: ["left", "center", "right", "left"],
          onChange,
        });

        fireEvent.click(
          screen.getByRole("button", { name: label }),
        );

        expect(onChange).toHaveBeenCalledWith([
          alignment,
          alignment,
          alignment,
          alignment,
        ]);
      },
    );

    it("should apply alignment to a single column", () => {
      const onChange = vi.fn();

      renderComponent({
        columnCount: 1,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Right" }),
      );

      expect(onChange).toHaveBeenCalledWith(["right"]);
    });
  });

  describe("Reset alignment", () => {
    it("should reset all columns to left alignment", () => {
      const onChange = vi.fn();

      renderComponent({
        columnCount: 3,
        alignments: ["center", "right", "center"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Reset" }),
      );

      expect(onChange).toHaveBeenCalledWith([
        "left",
        "left",
        "left",
      ]);
    });

    it("should reset a single column to left alignment", () => {
      const onChange = vi.fn();

      renderComponent({
        columnCount: 1,
        alignments: ["right"],
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Reset" }),
      );

      expect(onChange).toHaveBeenCalledWith(["left"]);
    });
  });

  describe("Disabled state", () => {
    it("should disable the Reset button", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByRole("button", { name: "Reset" }),
      ).toBeDisabled();
    });

    it("should disable all apply-to-all buttons", () => {
      renderComponent({ disabled: true });

      ["Left", "Center", "Right"].forEach((label) => {
        expect(
          screen.getByRole("button", { name: label }),
        ).toBeDisabled();
      });
    });

    it("should disable all individual alignment buttons", () => {
      renderComponent({
        disabled: true,
        columnCount: 2,
      });

      for (let column = 1; column <= 2; column++) {
        for (const alignment of ["Left", "Center", "Right"]) {
          expect(
            screen.getByRole("button", {
              name: `${alignment} alignment for column ${column}`,
            }),
          ).toBeDisabled();
        }
      }
    });

    it("should not call onChange when an individual alignment button is clicked", () => {
      const onChange = vi.fn();

      renderComponent({
        disabled: true,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Center alignment for column 1",
        }),
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should not call onChange when an apply-to-all button is clicked", () => {
      const onChange = vi.fn();

      renderComponent({
        disabled: true,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Right" }),
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should not call onChange when Reset is clicked", () => {
      const onChange = vi.fn();

      renderComponent({
        disabled: true,
        onChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Reset" }),
      );

      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
