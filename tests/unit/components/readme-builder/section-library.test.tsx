
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import SectionLibrary from "@/features/readme-builder/components/section-library";
import {
  README_SECTIONS,
  README_SECTION_CATEGORIES,
} from "@/config/readme-sections";

const renderSectionLibrary = (
  overrides: Partial<{
    selectedSectionIds: string[];
    onSelectionChange: (ids: string[]) => void;
    disabled: boolean;
    className: string;
  }> = {},
) => {
  const props = {
    selectedSectionIds: [],
    onSelectionChange: vi.fn(),
    disabled: false,
    className: "",
    ...overrides,
  };

  const result = render(<SectionLibrary {...props} />);

  return { ...result, props };
};

describe("SectionLibrary", () => {
  describe("Rendering", () => {
    it("renders the section library heading", () => {
      renderSectionLibrary();

      expect(screen.getByText("Section Library")).toBeInTheDocument();
      expect(
        screen.getByText("Choose sections for your README."),
      ).toBeInTheDocument();
    });

    it("renders the selection summary", () => {
      renderSectionLibrary({
        selectedSectionIds: ["title", "features"],
      });

      expect(
        screen.getByText(`2 / ${README_SECTIONS.length}`),
      ).toBeInTheDocument();
    });

    it("renders all README section categories", () => {
      renderSectionLibrary();

      for (const category of README_SECTION_CATEGORIES) {
        expect(
          screen.getByRole("button", { name: category }),
        ).toBeInTheDocument();
      }
    });

    it("renders all sections initially", () => {
      renderSectionLibrary();

      for (const section of README_SECTIONS) {
        expect(screen.getByText(section.title)).toBeInTheDocument();
      }
    });

    it("applies the custom className", () => {
      renderSectionLibrary({ className: "custom-library" });

      expect(
        screen.getByRole("region", { name: "README section library" }),
      ).toHaveClass("custom-library");
    });
  });

  describe("Section selection", () => {
    it("adds an optional section when selected", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({ onSelectionChange });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Add Features section",
        }),
      );

      expect(onSelectionChange).toHaveBeenCalledWith(["features"]);
    });

    it("removes an already selected optional section", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["title", "features"],
        onSelectionChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Remove Features section",
        }),
      );

      expect(onSelectionChange).toHaveBeenCalledWith(["title"]);
    });

    it("does not allow a required section to be removed", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["title"],
        onSelectionChange,
      });

      const requiredSection = screen.getByRole("button", {
        name: "Remove Project Title section",
      });

      expect(requiredSection).toBeDisabled();

      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it("preserves existing selections when adding another section", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["title", "badges"],
        onSelectionChange,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Add Features section",
        }),
      );

      expect(onSelectionChange).toHaveBeenCalledWith([
        "title",
        "badges",
        "features",
      ]);
    });
  });

  describe("Search", () => {
    it("filters sections by title", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search README sections",
        }),
        { target: { value: "Installation" } },
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
      expect(screen.queryByText("Features")).not.toBeInTheDocument();
    });

    it("filters sections by description", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "screenshots" } },
      );

      expect(screen.getByText("Demo")).toBeInTheDocument();
      expect(screen.getByText("Screenshots")).toBeInTheDocument();
    });

    it("filters sections by category", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "Community" } },
      );

      expect(screen.getByText("Contributing")).toBeInTheDocument();
      expect(screen.getByText("Acknowledgements")).toBeInTheDocument();
      expect(screen.queryByText("Installation")).not.toBeInTheDocument();
    });

    it("performs case-insensitive search", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "INSTALLATION" } },
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
    });

    it("trims whitespace from the search query", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "  Installation  " } },
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
    });

    it("shows an empty state when no sections match", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "nonexistent-section-xyz" } },
      );

      expect(screen.getByText("No sections found")).toBeInTheDocument();
      expect(
        screen.getByText("Try another search or category."),
      ).toBeInTheDocument();
    });

    it("clears filters from the empty state", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "nonexistent-section-xyz" } },
      );

      fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

      expect(screen.getByRole("searchbox")).toHaveValue("");
      expect(screen.getByText("Project Title")).toBeInTheDocument();
      expect(screen.getByText("Installation")).toBeInTheDocument();
    });
  });

  describe("Category filters", () => {
    it("shows all sections by default", () => {
      renderSectionLibrary();

      expect(screen.getByText("Project Title")).toBeInTheDocument();
      expect(screen.getByText("Installation")).toBeInTheDocument();
      expect(screen.getByText("Contributing")).toBeInTheDocument();
    });

    it("filters sections by the Technical category", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Technical" }),
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
      expect(screen.getByText("Tech Stack")).toBeInTheDocument();
      expect(screen.queryByText("Contributing")).not.toBeInTheDocument();
    });

    it("filters sections by the Introduction category", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Introduction" }),
      );

      expect(screen.getByText("Project Title")).toBeInTheDocument();
      expect(screen.getByText("Badges")).toBeInTheDocument();
      expect(screen.queryByText("Installation")).not.toBeInTheDocument();
    });

    it("returns to all sections when All is clicked", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Technical" }),
      );

      fireEvent.click(screen.getByRole("button", { name: "All" }));

      expect(screen.getByText("Installation")).toBeInTheDocument();
      expect(screen.getByText("Contributing")).toBeInTheDocument();
    });

    it("combines category filtering with search", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Technical" }),
      );

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "installation" } },
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
      expect(screen.queryByText("Tech Stack")).not.toBeInTheDocument();
    });
  });

  describe("Selection actions", () => {
    it("selects all visible optional sections", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({ onSelectionChange });

      fireEvent.click(
        screen.getByRole("button", { name: "Select all" }),
      );

      const expectedIds = README_SECTIONS
        .filter((section) => !section.required)
        .map((section) => section.id);

      expect(onSelectionChange).toHaveBeenCalledWith(expectedIds);
    });

    it("does not add duplicate section IDs when selecting all", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["title", "features"],
        onSelectionChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Select all" }),
      );

      const result = onSelectionChange.mock.calls[0][0];

      expect(new Set(result).size).toBe(result.length);
      expect(result).toContain("features");
    });

    it("selects only optional sections from the active category", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({ onSelectionChange });

      fireEvent.click(
        screen.getByRole("button", { name: "Technical" }),
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Select all" }),
      );

      const expectedIds = README_SECTIONS
        .filter(
          (section) =>
            section.category === "Technical" && !section.required,
        )
        .map((section) => section.id);

      expect(onSelectionChange).toHaveBeenCalledWith(expectedIds);
    });

    it("clears optional selections while preserving required sections", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["title", "features", "installation"],
        onSelectionChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Clear optional" }),
      );

      expect(onSelectionChange).toHaveBeenCalledWith(["title"]);
    });

    it("clears all selections when no required section is selected", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        selectedSectionIds: ["features", "installation"],
        onSelectionChange,
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Clear optional" }),
      );

      expect(onSelectionChange).toHaveBeenCalledWith([]);
    });

    it("disables Clear optional when no sections are selected", () => {
      renderSectionLibrary();

      expect(
        screen.getByRole("button", { name: "Clear optional" }),
      ).toBeDisabled();
    });
  });

  describe("Selected-only filter", () => {
    it("shows only selected sections when enabled", () => {
      renderSectionLibrary({
        selectedSectionIds: ["title", "features"],
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Show selected only" }),
      );

      expect(screen.getByText("Project Title")).toBeInTheDocument();
      expect(screen.getByText("Features")).toBeInTheDocument();
      expect(screen.queryByText("Installation")).not.toBeInTheDocument();
    });

    it("restores all matching sections when disabled", () => {
      renderSectionLibrary({
        selectedSectionIds: ["title"],
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Show selected only" }),
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Show all sections" }),
      );

      expect(screen.getByText("Installation")).toBeInTheDocument();
    });

    it("updates the selected-only button label", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Show selected only" }),
      );

      expect(
        screen.getByRole("button", { name: "Show all sections" }),
      ).toHaveAttribute("aria-pressed", "true");
    });

    it("shows an empty state when selected-only has no matching sections", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Show selected only" }),
      );

      expect(screen.getByText("No sections found")).toBeInTheDocument();
    });
  });

  describe("Collapse and expand", () => {
    it("collapses the library when the collapse button is clicked", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Collapse library" }),
      );

      expect(
        screen.getByRole("button", { name: "Expand library" }),
      ).toHaveAttribute("aria-expanded", "false");

      expect(
        screen.queryByRole("searchbox"),
      ).not.toBeInTheDocument();
    });

    it("expands the library after being collapsed", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Collapse library" }),
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Expand library" }),
      );

      expect(screen.getByRole("searchbox")).toBeInTheDocument();
      expect(screen.getByText("Project Title")).toBeInTheDocument();
    });
  });

  describe("Disabled state", () => {
    it("disables the search input", () => {
      renderSectionLibrary({ disabled: true });

      expect(screen.getByRole("searchbox")).toBeDisabled();
    });

    it("disables category filter buttons", () => {
      renderSectionLibrary({ disabled: true });

      expect(
        screen.getByRole("button", { name: "Technical" }),
      ).toBeDisabled();
    });

    it("disables selection action buttons", () => {
      renderSectionLibrary({
        disabled: true,
        selectedSectionIds: ["title", "features"],
      });

      expect(
        screen.getByRole("button", { name: "Select all" }),
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: "Clear optional" }),
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: "Show selected only" }),
      ).toBeDisabled();
    });

    it("does not change selection when disabled", () => {
      const onSelectionChange = vi.fn();

      renderSectionLibrary({
        disabled: true,
        onSelectionChange,
      });

      const featuresButton = screen.getByRole("button", {
        name: "Add Features section",
      });

      expect(featuresButton).toBeDisabled();

      expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it("disables the Select all button when no sections match", () => {
      renderSectionLibrary();

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "no-matching-section" } },
      );

      expect(
        screen.getByRole("button", { name: "Select all" }),
      ).toBeDisabled();
    });
  });

  describe("Footer", () => {
    it("displays the filtered section count", () => {
      renderSectionLibrary();

      expect(
        screen.getByText(
          `${README_SECTIONS.length} sections displayed · 0 selected`,
        ),
      ).toBeInTheDocument();
    });

    it("updates the displayed count after filtering", () => {
      renderSectionLibrary();

      fireEvent.click(
        screen.getByRole("button", { name: "Technical" }),
      );

      const technicalCount = README_SECTIONS.filter(
        (section) => section.category === "Technical",
      ).length;

      expect(
        screen.getByText(
          `${technicalCount} sections displayed · 0 selected`,
        ),
      ).toBeInTheDocument();
    });

    it("updates the selected count", () => {
      renderSectionLibrary({
        selectedSectionIds: ["title", "features"],
      });

      expect(
        screen.getByText(
          `${README_SECTIONS.length} sections displayed · 2 selected`,
        ),
      ).toBeInTheDocument();
    });
  });
});
