
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import SectionItem from "@/features/readme-builder/components/section-item";

import type { ReadmeSection } from "@/config/readme-sections";


const mockSection: ReadmeSection = {
  id: "installation",
  title: "Installation",
  description: "Instructions to install the project.",
  category: "Technical",
  defaultContent: "## Installation\n\nInstall the project dependencies.",
  required: false,
};

const mockRequiredSection: ReadmeSection = {
  id: "title",
  title: "Project Title",
  description: "Add your project name and a short tagline.",
  category: "Introduction",
  defaultContent: "# Project Name\n\nA short project description.",
  required: true,
};


describe("SectionItem", () => {
  it("renders the section title", () => {
    render(
      <SectionItem section={mockSection} onToggle={vi.fn()} />
    );

    expect(screen.getByText("Installation")).toBeInTheDocument();
  });

  it("renders the section description", () => {
    render(
      <SectionItem section={mockSection} onToggle={vi.fn()} />
    );

    expect(
      screen.getByText("Instructions to install the project.")
    ).toBeInTheDocument();
  });

  it("renders the section category", () => {
    render(
      <SectionItem section={mockSection} onToggle={vi.fn()} />
    );

    expect(screen.getByText("Getting Started")).toBeInTheDocument();
  });

  it("calls onToggle with the section ID when clicked", () => {
    const onToggle = vi.fn();

    render(
      <SectionItem section={mockSection} onToggle={onToggle} />
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add Installation section",
      })
    );

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith("installation");
  });

  it("shows Add label when section is not selected", () => {
    render(
      <SectionItem
        section={mockSection}
        selected={false}
        onToggle={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Add Installation section",
      })
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("shows Remove label when section is selected", () => {
    render(
      <SectionItem
        section={mockSection}
        selected
        onToggle={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Remove Installation section",
      })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("does not call onToggle when disabled", () => {
    const onToggle = vi.fn();

    render(
      <SectionItem
        section={mockSection}
        onToggle={onToggle}
        disabled
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Add Installation section",
      })
    ).toBeDisabled();

    expect(onToggle).not.toHaveBeenCalled();
  });

  it("does not allow a required section to be toggled", () => {
    const onToggle = vi.fn();

    render(
      <SectionItem
        section={mockRequiredSection}
        onToggle={onToggle}
      />
    );

    const button = screen.getByRole("button", {
      name: "Add Project Title section",
    });

    expect(button).toBeDisabled();
    expect(screen.getByText("Required")).toBeInTheDocument();

    fireEvent.click(button);

    expect(onToggle).not.toHaveBeenCalled();
  });

  it("hides the category when showCategory is false", () => {
    render(
      <SectionItem
        section={mockSection}
        onToggle={vi.fn()}
        showCategory={false}
      />
    );

    expect(screen.queryByText("Getting Started")).not.toBeInTheDocument();
  });

  it("hides the description when showDescription is false", () => {
    render(
      <SectionItem
        section={mockSection}
        onToggle={vi.fn()}
        showDescription={false}
      />
    );

    expect(
      screen.queryByText("Instructions to install the project.")
    ).not.toBeInTheDocument();
  });

  it("hides both category and description when both options are false", () => {
    render(
      <SectionItem
        section={mockSection}
        onToggle={vi.fn()}
        showCategory={false}
        showDescription={false}
      />
    );

    expect(screen.queryByText("Getting Started")).not.toBeInTheDocument();

    expect(
      screen.queryByText("Instructions to install the project.")
    ).not.toBeInTheDocument();
  });

  it("applies a custom className", () => {
    render(
      <SectionItem
        section={mockSection}
        onToggle={vi.fn()}
        className="custom-section-item"
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Add Installation section",
      })
    ).toHaveClass("custom-section-item");
  });

  it("renders the selected state styling", () => {
    render(
      <SectionItem
        section={mockSection}
        onToggle={vi.fn()}
        selected
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Remove Installation section",
      })
    ).toHaveClass("border-primary/50");
  });

  it("renders the unselected state styling", () => {
    render(
      <SectionItem section={mockSection} onToggle={vi.fn()} />
    );

    expect(
      screen.getByRole("button", {
        name: "Add Installation section",
      })
    ).toHaveClass("border-border");
  });
});