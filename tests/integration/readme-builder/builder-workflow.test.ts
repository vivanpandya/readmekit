
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  README_SECTIONS,
} from "@/config/readme-sections";

import {
  README_BUILDER_TEMPLATES,
  DEFAULT_README_BUILDER_SETTINGS,
} from "@/config/readme-builder";

import { useReadmeBuilder } from "@/features/readme-builder/hooks/use-readme-builder";

describe("README Builder Workflow", () => {
  describe("Initial state", () => {
    it("should initialize with the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.selectedTemplate).toBe(
        DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
      );
    });

    it("should initialize sections from the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.sections.length).toBeGreaterThan(0);

      result.current.sections.forEach((item) => {
        expect(item.content).toBe(item.section.defaultContent);
      });
    });

    it("should expose selected section IDs", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.selectedSectionIds).toEqual(
        result.current.sections.map((item) => item.section.id)
      );
    });

    it("should initialize Markdown and character count", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.markdown).toBe(
        result.current.generateMarkdown()
      );

      expect(result.current.characterCount).toBe(
        result.current.markdown.length
      );
    });
  });

  describe("Section management", () => {
    it("should add an available section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = README_SECTIONS.find(
        (item) =>
          !item.required &&
          !result.current.selectedSectionIds.includes(item.id)
      );

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.addSection(section.id);
      });

      expect(result.current.selectedSectionIds).toContain(section.id);

      expect(
        result.current.sections.find(
          (item) => item.section.id === section.id
        )?.content
      ).toBe(section.defaultContent);
    });

    it("should not add a section that is already selected", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const existingSection = result.current.sections[0];

      expect(existingSection).toBeDefined();

      if (!existingSection) return;

      const initialCount = result.current.sections.length;

      act(() => {
        result.current.addSection(existingSection.section.id);
      });

      expect(result.current.sections).toHaveLength(initialCount);
    });

    it("should ignore an invalid section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialSections = result.current.sections;

      act(() => {
        result.current.addSection("invalid-section-id");
      });

      expect(result.current.sections).toEqual(initialSections);
    });

    it("should remove an optional section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const optionalSection = result.current.sections.find(
        (item) => !item.section.required
      );

      expect(optionalSection).toBeDefined();

      if (!optionalSection) return;

      act(() => {
        result.current.removeSection(optionalSection.section.id);
      });

      expect(result.current.selectedSectionIds).not.toContain(
        optionalSection.section.id
      );
    });

    it("should prevent removal of required sections", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const requiredSection = result.current.sections.find(
        (item) => item.section.required
      );

      if (!requiredSection) {
        return;
      }

      act(() => {
        result.current.removeSection(requiredSection.section.id);
      });

      expect(result.current.selectedSectionIds).toContain(
        requiredSection.section.id
      );
    });

    it("should update section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      const updatedContent = "## Updated Content\n\nThis is a test.";

      act(() => {
        result.current.updateSection(
          section.section.id,
          updatedContent
        );
      });

      const updatedSection = result.current.sections.find(
        (item) => item.section.id === section.section.id
      );

      expect(updatedSection?.content).toBe(updatedContent);
      expect(result.current.markdown).toContain(updatedContent);
    });

    it("should reset section content to its default", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(
          section.section.id,
          "Temporary modified content"
        );
      });

      act(() => {
        result.current.resetSection(section.section.id);
      });

      const resetSection = result.current.sections.find(
        (item) => item.section.id === section.section.id
      );

      expect(resetSection?.content).toBe(
        section.section.defaultContent
      );
    });

    it("should ignore updates for unknown section IDs", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialSections = result.current.sections;

      act(() => {
        result.current.updateSection(
          "invalid-section-id",
          "Some content"
        );
      });

      expect(result.current.sections).toEqual(initialSections);
    });

    it("should ignore reset requests for unknown section IDs", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialSections = result.current.sections;

      act(() => {
        result.current.resetSection("invalid-section-id");
      });

      expect(result.current.sections).toEqual(initialSections);
    });
  });

  describe("Section ordering", () => {
    it("should move a section down", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const firstSection = result.current.sections[0];
      const secondSection = result.current.sections[1];

      expect(firstSection).toBeDefined();
      expect(secondSection).toBeDefined();

      if (!firstSection || !secondSection) return;

      act(() => {
        result.current.moveSection(firstSection.section.id, "down");
      });

      expect(result.current.sections[1]?.section.id).toBe(
        firstSection.section.id
      );

      expect(result.current.sections[0]?.section.id).toBe(
        secondSection.section.id
      );
    });

    it("should move a section up", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const firstSection = result.current.sections[0];
      const secondSection = result.current.sections[1];

      expect(firstSection).toBeDefined();
      expect(secondSection).toBeDefined();

      if (!firstSection || !secondSection) return;

      act(() => {
        result.current.moveSection(secondSection.section.id, "up");
      });

      expect(result.current.sections[0]?.section.id).toBe(
        secondSection.section.id
      );
    });

    it("should not move the first section further up", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const firstSection = result.current.sections[0];

      expect(firstSection).toBeDefined();

      if (!firstSection) return;

      const initialSections = result.current.sections;

      act(() => {
        result.current.moveSection(firstSection.section.id, "up");
      });

      expect(result.current.sections).toEqual(initialSections);
    });

    it("should not move the last section further down", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const lastSection =
        result.current.sections[result.current.sections.length - 1];

      expect(lastSection).toBeDefined();

      if (!lastSection) return;

      const initialSections = result.current.sections;

      act(() => {
        result.current.moveSection(lastSection.section.id, "down");
      });

      expect(result.current.sections).toEqual(initialSections);
    });

    it("should ignore an unknown section ID when moving", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialSections = result.current.sections;

      act(() => {
        result.current.moveSection("invalid-section-id", "up");
      });

      expect(result.current.sections).toEqual(initialSections);
    });

    it("should reorder sections using the supplied array", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const reversedSections = [...result.current.sections].reverse();

      act(() => {
        result.current.reorderSections(reversedSections);
      });

      expect(result.current.sections).toEqual(reversedSections);
    });
  });

  describe("Template management", () => {
    it("should switch to another available template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const anotherTemplate = README_BUILDER_TEMPLATES.find(
        (template) =>
          template.id !== result.current.selectedTemplate
      );

      if (!anotherTemplate) {
        return;
      }

      act(() => {
        result.current.setTemplate(anotherTemplate.id);
      });

      expect(result.current.selectedTemplate).toBe(
        anotherTemplate.id
      );
    });

    it("should initialize sections when switching templates", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const anotherTemplate = README_BUILDER_TEMPLATES.find(
        (template) =>
          template.id !== result.current.selectedTemplate
      );

      if (!anotherTemplate) {
        return;
      }

      act(() => {
        result.current.setTemplate(anotherTemplate.id);
      });

      result.current.sections.forEach((item) => {
        expect(item.content).toBe(item.section.defaultContent);
      });
    });

    it("should ignore an invalid template ID", () => {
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

    it("should reset the builder to the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      if (section) {
        act(() => {
          result.current.updateSection(
            section.section.id,
            "Modified content"
          );
        });
      }

      act(() => {
        result.current.resetBuilder();
      });

      expect(result.current.selectedTemplate).toBe(
        DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
      );

      result.current.sections.forEach((item) => {
        expect(item.content).toBe(item.section.defaultContent);
      });
    });
  });

  describe("Markdown generation", () => {
    it("should generate Markdown from selected sections", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.generateMarkdown()).toBe(
        result.current.markdown
      );
    });

    it("should update generated Markdown when section content changes", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      const updatedContent = "## Workflow Test\n\nGenerated successfully.";

      act(() => {
        result.current.updateSection(
          section.section.id,
          updatedContent
        );
      });

      expect(result.current.markdown).toContain(updatedContent);
    });

    it("should exclude empty section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(section.section.id, "");
      });

      expect(result.current.markdown).not.toContain(
        section.section.defaultContent
      );
    });

    it("should trim whitespace around section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(
          section.section.id,
          "   ## Trimmed Content   "
        );
      });

      expect(result.current.markdown).toContain("## Trimmed Content");
      expect(result.current.markdown).not.toContain(
        "   ## Trimmed Content   "
      );
    });

    it("should generate a table of contents when headings exist and TOC is enabled", () => {
      if (!DEFAULT_README_BUILDER_SETTINGS.autoGenerateTableOfContents) {
        return;
      }

      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(
          section.section.id,
          "## Installation\n\nInstall the package.\n\n### Requirements\n\nNode.js"
        );
      });

      expect(result.current.markdown).toContain(
        "## Table of Contents"
      );

      expect(result.current.markdown).toContain(
        "[Installation](#installation)"
      );

      expect(result.current.markdown).toContain(
        "[Requirements](#requirements)"
      );
    });

    it("should not generate a table of contents when no headings exist", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const currentSections = result.current.sections;

      act(() => {
        currentSections.forEach((item) => {
          result.current.updateSection(item.section.id, "Plain text only");
        });
      });

      expect(result.current.markdown).not.toContain(
        "## Table of Contents"
      );
    });

    it("should generate unique slugs for duplicate headings", () => {
      if (!DEFAULT_README_BUILDER_SETTINGS.autoGenerateTableOfContents) {
        return;
      }

      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(
          section.section.id,
          "## Installation\n\nFirst section.\n\n## Installation\n\nSecond section."
        );
      });

      expect(result.current.markdown).toContain(
        "[Installation](#installation)"
      );

      expect(result.current.markdown).toContain(
        "[Installation](#installation-1)"
      );
    });
  });

  describe("Markdown statistics", () => {
    it("should calculate the word count correctly", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const expectedWordCount = result.current.markdown.trim()
        ? result.current.markdown.trim().split(/\s+/).length
        : 0;

      expect(result.current.wordCount).toBe(expectedWordCount);
    });

    it("should calculate the character count correctly", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.characterCount).toBe(
        result.current.markdown.length
      );
    });

    it("should update statistics when Markdown changes", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const section = result.current.sections[0];

      expect(section).toBeDefined();

      if (!section) return;

      act(() => {
        result.current.updateSection(
          section.section.id,
          "One two three four five"
        );
      });

      expect(result.current.wordCount).toBeGreaterThan(0);

      expect(result.current.characterCount).toBe(
        result.current.markdown.length
      );
    });
  });
});
