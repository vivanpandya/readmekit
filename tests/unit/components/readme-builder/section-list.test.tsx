
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import SectionList, {
  type ReadmeSectionItem,
} from "@/features/readme-builder/components/section-list";

import type { ReadmeSection } from "@/config/readme-sections";

const createSection = (
  overrides: Partial<ReadmeSection> = {}
): ReadmeSection => ({
  id: "overview",
  title: "Overview",
  description: "Describe your project.",
  category: "Introduction",
  defaultContent: "## Overview\n\nDefault overview content.",
  required: false,
  ...overrides,
});

const createItems = (): ReadmeSectionItem[] => [
  {
    section: createSection({
      id: "title",
      title: "Project Title",
      required: true,
      defaultContent: "# Project Name",
    }),
    content: "# My Project",
  },
  {
    section: createSection({
      id: "overview",
      title: "Overview",
      defaultContent: "## Overview\n\nDefault overview content.",
    }),
    content: "My project overview.",
  },
  {
    section: createSection({
      id: "features",
      title: "Features",
      category: "Project Details",
      defaultContent: "## Features\n\n- Feature 1",
    }),
    content: "## Features\n\n- Feature A",
  },
];

const getDraggableItem = (sectionNumber: string): HTMLElement => {
  const label = screen.getByText(sectionNumber);
  const container = label.closest('[draggable="true"]');

  if (!container) {
    throw new Error(`Could not find draggable item: ${sectionNumber}`);
  }

  return container as HTMLElement;
};

describe("SectionList", () => {
  it("renders the section list heading", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(
      screen.getByText("Your README Sections")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Arrange and customize your sections.")
    ).toBeInTheDocument();
  });

  it("renders all provided sections", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(screen.getByText("Project Title")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Features")).toBeInTheDocument();
  });

  it("displays the correct section count", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(screen.getByText("3 sections")).toBeInTheDocument();
  });

  it("displays section ordering numbers", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(screen.getByText("SECTION 01")).toBeInTheDocument();
    expect(screen.getByText("SECTION 02")).toBeInTheDocument();
    expect(screen.getByText("SECTION 03")).toBeInTheDocument();
  });

  it("renders the empty state when no sections exist", () => {
    render(<SectionList items={[]} onChange={vi.fn()} />);

    expect(
      screen.getByText("No sections added yet")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Choose sections from the Section Library to get started."
      )
    ).toBeInTheDocument();

    expect(screen.queryByText("0 sections")).toBeInTheDocument();
    expect(
      screen.queryByText("Drag sections to reorder them, or use the arrow controls.")
    ).not.toBeInTheDocument();
  });

  it("updates section content when the editor changes", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    fireEvent.change(
      screen.getByRole("textbox", {
        name: "MARKDOWN CONTENT",
      }),
      {
        target: { value: "Updated project title" },
      }
    );

    expect(onChange).toHaveBeenCalledWith([
      {
        ...items[0],
        content: "Updated project title",
      },
      items[1],
      items[2],
    ]);
  });

  it("removes an optional section", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Remove Overview",
      })[0]
    );

    expect(onChange).toHaveBeenCalledWith([
      items[0],
      items[2],
    ]);
  });

  it("does not render a remove button for required sections", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(
      screen.queryByRole("button", {
        name: "Remove Project Title",
      })
    ).not.toBeInTheDocument();
  });

  it("moves a section down", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Move Project Title down",
      })[0]
    );

    expect(onChange).toHaveBeenCalledWith([
      items[1],
      items[0],
      items[2],
    ]);
  });

  it("moves a section up", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Move Features up",
      })[0]
    );

    expect(onChange).toHaveBeenCalledWith([
      items[0],
      items[2],
      items[1],
    ]);
  });

  it("disables moving the first section up", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(
      screen.getAllByRole("button", {
        name: "Move Project Title up",
      })[0]
    ).toBeDisabled();
  });

  it("disables moving the last section down", () => {
    render(
      <SectionList items={createItems()} onChange={vi.fn()} />
    );

    expect(
      screen.getAllByRole("button", {
        name: "Move Features down",
      })[0]
    ).toBeDisabled();
  });

  it("resets section content to its default content", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", {
      name: /reset content/i,
    }));

    expect(onChange).toHaveBeenCalledWith([
      items[0],
      {
        ...items[1],
        content: items[1].section.defaultContent,
      },
      items[2],
    ]);
  });

  it("does not update content for a disabled list", () => {
    const onChange = vi.fn();

    render(
      <SectionList
        items={createItems()}
        onChange={onChange}
        disabled
      />
    );

    expect(
      screen.getByRole("textbox", {
        name: "MARKDOWN CONTENT",
      })
    ).toBeDisabled();

    expect(
      screen.getAllByRole("button", {
        name: "Remove Overview",
      })[0]
    ).toBeDisabled();
  });

  it("disables drag and drop when the list is disabled", () => {
    render(
      <SectionList
        items={createItems()}
        onChange={vi.fn()}
        disabled
      />
    );

    expect(getDraggableItem("SECTION 01")).toHaveAttribute(
      "draggable",
      "false"
    );
  });

  it("reorders sections using drag and drop", () => {
    const items = createItems();
    const onChange = vi.fn();

    render(<SectionList items={items} onChange={onChange} />);

    const dataTransfer = {
      effectAllowed: "",
      dropEffect: "",
      setData: vi.fn(),
      getData: vi.fn(),
    };

    const firstItem = getDraggableItem("SECTION 01");
    const secondItem = getDraggableItem("SECTION 02");

    fireEvent.dragStart(firstItem, { dataTransfer });
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      "text/plain",
      "title"
    );

    fireEvent.dragOver(secondItem, { dataTransfer });
    fireEvent.drop(secondItem, { dataTransfer });

    expect(onChange).toHaveBeenCalledWith([
      items[1],
      items[0],
      items[2],
    ]);
  });

  it("does not change the list when dragging and dropping on the same section", () => {
    const onChange = vi.fn();

    render(
      <SectionList items={createItems()} onChange={onChange} />
    );

    const dataTransfer = {
      effectAllowed: "",
      dropEffect: "",
      setData: vi.fn(),
      getData: vi.fn(),
    };

    const firstItem = getDraggableItem("SECTION 01");

    fireEvent.dragStart(firstItem, { dataTransfer });
    fireEvent.drop(firstItem, { dataTransfer });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not render the footer when the list is empty", () => {
    render(<SectionList items={[]} onChange={vi.fn()} />);

    expect(
      screen.queryByText(
        "Drag sections to reorder them, or use the arrow controls."
      )
    ).not.toBeInTheDocument();
  });
});
