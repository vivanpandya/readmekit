
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import useReadmeBuilder from "@/features/readme-builder/hooks/use-readme-builder";

import {
  README_SECTIONS,
} from "@/config/readme-sections";

import {
  README_BUILDER_TEMPLATES,
  DEFAULT_README_BUILDER_SETTINGS,
  getReadmeBuilderSections,
} from "@/config/readme-builder";

describe("useReadmeBuilder", () => {
  it("initializes with the default template", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    expect(result.current.selectedTemplate).toBe(
      DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
    );
  });

  it("initializes sections from the default template", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const expectedSections = getReadmeBuilderSections(
      DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
    );

    expect(result.current.sections).toEqual(
      expectedSections.map((section) => ({
        section,
        content: section.defaultContent,
      }))
    );
  });

  it("initializes selected section IDs correctly", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    expect(result.current.selectedSectionIds).toEqual(
      result.current.sections.map((item) => item.section.id)
    );
  });

  it("initializes generated markdown", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    expect(result.current.markdown).toBe(
      result.current.generateMarkdown()
    );
  });

  it("adds a section that is not already selected", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const additionalSection = README_SECTIONS.find(
      (section) =>
        !result.current.selectedSectionIds.includes(section.id)
    );

    expect(additionalSection).toBeDefined();

    if (!additionalSection) return;

    act(() => {
      result.current.addSection(additionalSection.id);
    });

    expect(result.current.selectedSectionIds).toContain(
      additionalSection.id
    );

    expect(result.current.sections.at(-1)).toEqual({
      section: additionalSection,
      content: additionalSection.defaultContent,
    });
  });

  it("does not add a section that is already selected", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const existingId = result.current.sections[0].section.id;
    const initialLength = result.current.sections.length;

    act(() => {
      result.current.addSection(existingId);
    });

    expect(result.current.sections).toHaveLength(initialLength);
  });

  it("does not add an unknown section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    act(() => {
      result.current.addSection("unknown-section-id");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("removes an optional section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const optionalSection = result.current.sections.find(
      (item) => !item.section.required
    );

    expect(optionalSection).toBeDefined();

    if (!optionalSection) return;

    const sectionId = optionalSection.section.id;

    act(() => {
      result.current.removeSection(sectionId);
    });

    expect(result.current.selectedSectionIds).not.toContain(
      sectionId
    );
  });

  it("does not remove a required section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const requiredSection = result.current.sections.find(
      (item) => item.section.required
    );

    expect(requiredSection).toBeDefined();

    if (!requiredSection) return;

    const initialSections = result.current.sections;

    act(() => {
      result.current.removeSection(requiredSection.section.id);
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("does nothing when removing an unknown section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    act(() => {
      result.current.removeSection("unknown-section-id");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("updates the content of a section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionId = result.current.sections[0].section.id;
    const updatedContent = "# Updated Project\n\nNew description.";

    act(() => {
      result.current.updateSection(sectionId, updatedContent);
    });

    expect(
      result.current.sections[0].content
    ).toBe(updatedContent);
  });

  it("does not modify other sections when updating content", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;
    const targetId = initialSections[0].section.id;

    act(() => {
      result.current.updateSection(targetId, "Updated content");
    });

    expect(result.current.sections[1]).toEqual(
      initialSections[1]
    );
  });

  it("does nothing when updating an unknown section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    act(() => {
      result.current.updateSection(
        "unknown-section-id",
        "Some content"
      );
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("resets a section to its default content", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionId = result.current.sections[0].section.id;
    const defaultContent =
      result.current.sections[0].section.defaultContent;

    act(() => {
      result.current.updateSection(sectionId, "Modified content");
    });

    act(() => {
      result.current.resetSection(sectionId);
    });

    expect(result.current.sections[0].content).toBe(
      defaultContent
    );
  });

  it("does nothing when resetting an unknown section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    act(() => {
      result.current.resetSection("unknown-section-id");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("reorders sections using the provided array", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const reversedSections = [...result.current.sections].reverse();

    act(() => {
      result.current.reorderSections(reversedSections);
    });

    expect(result.current.sections).toEqual(reversedSections);
  });

  it("moves a section up", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    if (initialSections.length < 2) return;

    const secondSectionId = initialSections[1].section.id;

    act(() => {
      result.current.moveSection(secondSectionId, "up");
    });

    expect(result.current.sections[0]).toEqual(
      initialSections[1]
    );

    expect(result.current.sections[1]).toEqual(
      initialSections[0]
    );
  });

  it("moves a section down", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    if (initialSections.length < 2) return;

    const firstSectionId = initialSections[0].section.id;

    act(() => {
      result.current.moveSection(firstSectionId, "down");
    });

    expect(result.current.sections[0]).toEqual(
      initialSections[1]
    );

    expect(result.current.sections[1]).toEqual(
      initialSections[0]
    );
  });

  it("does not move the first section further up", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;
    const firstSectionId = initialSections[0].section.id;

    act(() => {
      result.current.moveSection(firstSectionId, "up");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("does not move the last section further down", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;
    const lastSectionId =
      initialSections[initialSections.length - 1].section.id;

    act(() => {
      result.current.moveSection(lastSectionId, "down");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("does nothing when moving an unknown section", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialSections = result.current.sections;

    act(() => {
      result.current.moveSection("unknown-section-id", "up");
    });

    expect(result.current.sections).toEqual(initialSections);
  });

  it("changes the selected template", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const alternativeTemplate = README_BUILDER_TEMPLATES.find(
      (template) =>
        template.id !== result.current.selectedTemplate
    );

    if (!alternativeTemplate) return;

    act(() => {
      result.current.setTemplate(alternativeTemplate.id);
    });

    expect(result.current.selectedTemplate).toBe(
      alternativeTemplate.id
    );

    expect(result.current.sections).toEqual(
      getReadmeBuilderSections(alternativeTemplate.id).map(
        (section) => ({
          section,
          content: section.defaultContent,
        })
      )
    );
  });

  it("does not change state for an invalid template", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const initialTemplate = result.current.selectedTemplate;
    const initialSections = result.current.sections;

    act(() => {
      result.current.setTemplate(
        "invalid-template" as typeof initialTemplate
      );
    });

    expect(result.current.selectedTemplate).toBe(initialTemplate);
    expect(result.current.sections).toEqual(initialSections);
  });

  it("generates markdown from section contents", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    act(() => {
      result.current.updateSection(
        result.current.sections[0].section.id,
        "# My README"
      );
    });

    expect(result.current.generateMarkdown()).toContain(
      "# My README"
    );
  });

  it("trims section content when generating markdown", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionId = result.current.sections[0].section.id;

    act(() => {
      result.current.updateSection(
        sectionId,
        "  # Trimmed README  "
      );
    });

    expect(result.current.generateMarkdown()).toContain(
      "# Trimmed README"
    );
  });

  it("excludes empty section content from generated markdown", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionId = result.current.sections[0].section.id;

    act(() => {
      result.current.updateSection(sectionId, "   ");
    });

    expect(result.current.generateMarkdown()).not.toContain(
      "   "
    );
  });

  it("generates a table of contents when enabled", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    if (
      !DEFAULT_README_BUILDER_SETTINGS.autoGenerateTableOfContents
    ) {
      return;
    }

    const markdown = result.current.generateMarkdown();

    expect(markdown).toContain("## Table of Contents");
  });

  it("does not generate a table of contents when disabled", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    if (
      DEFAULT_README_BUILDER_SETTINGS.autoGenerateTableOfContents
    ) {
      return;
    }

    expect(result.current.generateMarkdown()).not.toContain(
      "## Table of Contents"
    );
  });

  it("updates markdown when section content changes", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionId = result.current.sections[0].section.id;

    act(() => {
      result.current.updateSection(
        sectionId,
        "# Updated Markdown Content"
      );
    });

    expect(result.current.markdown).toContain(
      "# Updated Markdown Content"
    );
  });

  it("calculates word count correctly", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    expect(result.current.wordCount).toBe(
      result.current.markdown.trim()
        ? result.current.markdown.trim().split(/\s+/).length
        : 0
    );
  });

  it("calculates character count correctly", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    expect(result.current.characterCount).toBe(
      result.current.markdown.length
    );
  });

  it("resets the complete builder to its default state", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const additionalSection = README_SECTIONS.find(
      (section) =>
        !result.current.selectedSectionIds.includes(section.id)
    );

    act(() => {
      result.current.updateSection(
        result.current.sections[0].section.id,
        "Modified README"
      );

      if (additionalSection) {
        result.current.addSection(additionalSection.id);
      }
    });

    act(() => {
      result.current.resetBuilder();
    });

    expect(result.current.selectedTemplate).toBe(
      DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
    );

    expect(result.current.sections).toEqual(
      getReadmeBuilderSections(
        DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
      ).map((section) => ({
        section,
        content: section.defaultContent,
      }))
    );
  });

  it("keeps selected section IDs synchronized with sections", () => {
    const { result } = renderHook(() => useReadmeBuilder());

    const sectionToRemove = result.current.sections.find(
      (item) => !item.section.required
    );

    if (!sectionToRemove) return;

    act(() => {
      result.current.removeSection(sectionToRemove.section.id);
    });

    expect(result.current.selectedSectionIds).toEqual(
      result.current.sections.map((item) => item.section.id)
    );
  });
});
