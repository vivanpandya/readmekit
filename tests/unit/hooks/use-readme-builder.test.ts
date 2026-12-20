
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";


const mocks = vi.hoisted(() => {
  const intro = {
    id: "intro",
    title: "Introduction",
    description: "Project introduction",
    defaultContent: "# My Project\n\nA sample project.",
    required: true,
  };

  const installation = {
    id: "installation",
    title: "Installation",
    description: "Installation instructions",
    defaultContent: "## Installation\n\nInstall the dependencies.",
    required: false,
  };

  const usage = {
    id: "usage",
    title: "Usage",
    description: "Usage instructions",
    defaultContent: "## Usage\n\nRun the application.",
    required: false,
  };

  const features = {
    id: "features",
    title: "Features",
    description: "Project features",
    defaultContent: "## Features\n\n- Feature one",
    required: false,
  };

  return {
    intro,
    installation,
    usage,
    features,

    allSections: [intro, installation, usage, features],

    getSections: vi.fn((templateId: string) => {
      if (templateId === "open-source") {
        return [intro, features, installation];
      }

      return [intro, installation];
    }),
  };
});


vi.mock("@/config/readme-sections", () => ({
  README_SECTIONS: mocks.allSections,
}));

vi.mock("@/config/readme-builder", () => ({
  README_BUILDER_TEMPLATES: [
    { id: "basic", name: "Basic Template" },
    { id: "open-source", name: "open-source Template" },
  ],

  DEFAULT_README_BUILDER_SETTINGS: {
    defaultTemplate: "basic",
    autoGenerateTableOfContents: true,
  },

  getReadmeBuilderSections: mocks.getSections,
}));

import { useReadmeBuilder } from "@/features/readme-builder/hooks/use-readme-builder";

describe("useReadmeBuilder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --------------------------------------------------
  // Initial state
  // --------------------------------------------------

  describe("Initial state", () => {
    it("should initialize with the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.selectedTemplate).toBe("basic");
    });

    it("should initialize sections from the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(mocks.getSections).toHaveBeenCalledWith("basic");

      expect(result.current.sections).toHaveLength(2);

      expect(
        result.current.sections.map((item) => item.section.id),
      ).toEqual(["intro", "installation"]);
    });

    it("should initialize each section with its default content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.sections[0].content).toBe(
        mocks.intro.defaultContent,
      );

      expect(result.current.sections[1].content).toBe(
        mocks.installation.defaultContent,
      );
    });

    it("should expose selected section IDs", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.selectedSectionIds).toEqual([
        "intro",
        "installation",
      ]);
    });

    it("should expose all builder methods", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(typeof result.current.setTemplate).toBe("function");
      expect(typeof result.current.addSection).toBe("function");
      expect(typeof result.current.removeSection).toBe("function");
      expect(typeof result.current.updateSection).toBe("function");
      expect(typeof result.current.resetSection).toBe("function");
      expect(typeof result.current.reorderSections).toBe("function");
      expect(typeof result.current.moveSection).toBe("function");
      expect(typeof result.current.generateMarkdown).toBe("function");
      expect(typeof result.current.resetBuilder).toBe("function");
    });
  });

  // --------------------------------------------------
  // Template selection
  // --------------------------------------------------

    describe("setTemplate", () => {
    it("should change the selected template", () => {
        const { result } = renderHook(() => useReadmeBuilder());

        act(() => {
        result.current.setTemplate("open-source");
        });

        expect(result.current.selectedTemplate).toBe("open-source");
    });

    it("should load sections belonging to the selected template", () => {
        const { result } = renderHook(() => useReadmeBuilder());

        act(() => {
        result.current.setTemplate("open-source");
        });

        expect(
        result.current.sections.map((item) => item.section.id)
        ).toEqual(["intro", "features", "installation"]);
    });
    });

    it("should reset section content when changing templates", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "Custom introduction");
      });

      expect(result.current.sections[0].content).toBe(
        "Custom introduction",
      );

      act(() => {
        result.current.setTemplate("open-source");
      });

      expect(result.current.sections[0].content).toBe(
        mocks.intro.defaultContent,
      );
    });

    it("should update selected section IDs after changing templates", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.setTemplate("open-source");
      });

      expect(result.current.selectedSectionIds).toEqual([
        "intro",
        "features",
        "installation",
      ]);
    });

    it("should ignore an invalid template ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.setTemplate("invalid" as never);
      });

      expect(result.current.selectedTemplate).toBe("basic");
      expect(result.current.sections).toBe(originalSections);
    });
  });

  // --------------------------------------------------
  // Add section
  // --------------------------------------------------

  describe("addSection", () => {
    it("should add an available section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      expect(result.current.sections).toHaveLength(3);

      expect(result.current.selectedSectionIds).toContain("usage");
    });

    it("should initialize an added section with default content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      const addedSection = result.current.sections.find(
        (item) => item.section.id === "usage",
      );

      expect(addedSection?.content).toBe(mocks.usage.defaultContent);
    });

    it("should append the added section at the end", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      expect(result.current.selectedSectionIds).toEqual([
        "intro",
        "installation",
        "usage",
      ]);
    });

    it("should not add a duplicate section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.addSection("intro");
      });

      expect(result.current.sections).toBe(originalSections);
      expect(result.current.sections).toHaveLength(2);
    });

    it("should ignore an unknown section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.addSection("unknown-section");
      });

      expect(result.current.sections).toBe(originalSections);
    });
  });

  // --------------------------------------------------
  // Remove section
  // --------------------------------------------------

  describe("removeSection", () => {
    it("should remove an optional section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.removeSection("installation");
      });

      expect(result.current.selectedSectionIds).toEqual(["intro"]);
    });

    it("should not remove a required section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.removeSection("intro");
      });

      expect(result.current.selectedSectionIds).toContain("intro");
    });

    it("should ignore an unknown section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.removeSection("unknown-section");
      });

      expect(result.current.sections).toBe(originalSections);
    });

    it("should update selected section IDs after removal", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.removeSection("installation");
      });

      expect(result.current.selectedSectionIds).toEqual(["intro"]);
    });
  });

  // --------------------------------------------------
  // Update section
  // --------------------------------------------------

  describe("updateSection", () => {
    it("should update section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection(
          "intro",
          "# Updated Project\n\nUpdated description.",
        );
      });

      expect(result.current.sections[0].content).toBe(
        "# Updated Project\n\nUpdated description.",
      );
    });

    it("should update only the targeted section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalInstallationContent =
        result.current.sections[1].content;

      act(() => {
        result.current.updateSection("intro", "Updated introduction");
      });

      expect(result.current.sections[0].content).toBe(
        "Updated introduction",
      );

      expect(result.current.sections[1].content).toBe(
        originalInstallationContent,
      );
    });

    it("should allow empty section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "");
      });

      expect(result.current.sections[0].content).toBe("");
    });

    it("should ignore an unknown section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.updateSection("unknown-section", "Some content");
      });

      expect(result.current.sections).toBe(originalSections);
    });
  });

  // --------------------------------------------------
  // Reset section
  // --------------------------------------------------

  describe("resetSection", () => {
    it("should restore section content to its default content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "Custom content");
      });

      act(() => {
        result.current.resetSection("intro");
      });

      expect(result.current.sections[0].content).toBe(
        mocks.intro.defaultContent,
      );
    });

    it("should reset only the targeted section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "Custom introduction");
        result.current.updateSection("installation", "Custom installation");
      });

      act(() => {
        result.current.resetSection("intro");
      });

      expect(result.current.sections[0].content).toBe(
        mocks.intro.defaultContent,
      );

      expect(result.current.sections[1].content).toBe(
        "Custom installation",
      );
    });

    it("should ignore an unknown section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.resetSection("unknown-section");
      });

      expect(result.current.sections).toBe(originalSections);
    });
  });

  // --------------------------------------------------
  // Reorder sections
  // --------------------------------------------------

  describe("reorderSections", () => {
    it("should reorder sections using the provided array", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.reorderSections([...result.current.sections].reverse());
      });

      expect(result.current.selectedSectionIds).toEqual([
        "installation",
        "intro",
      ]);
    });

    it("should update selected section IDs after reordering", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      act(() => {
        result.current.reorderSections([...result.current.sections].reverse());
      });

      expect(result.current.selectedSectionIds).toEqual([
        "usage",
        "installation",
        "intro",
      ]);
    });
  });

  // --------------------------------------------------
  // Move section
  // --------------------------------------------------

  describe("moveSection", () => {
    it("should move a section up by one position", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      act(() => {
        result.current.moveSection("usage", "up");
      });

      expect(result.current.selectedSectionIds).toEqual([
        "intro",
        "usage",
        "installation",
      ]);
    });

    it("should move a section down by one position", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.moveSection("intro", "down");
      });

      expect(result.current.selectedSectionIds).toEqual([
        "installation",
        "intro",
      ]);
    });

    it("should not move the first section further up", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.moveSection("intro", "up");
      });

      expect(result.current.sections).toBe(originalSections);
    });

    it("should not move the last section further down", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.moveSection("installation", "down");
      });

      expect(result.current.sections).toBe(originalSections);
    });

    it("should ignore an unknown section ID", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const originalSections = result.current.sections;

      act(() => {
        result.current.moveSection("unknown-section", "up");
      });

      expect(result.current.sections).toBe(originalSections);
    });
  });

  // --------------------------------------------------
  // Markdown generation
  // --------------------------------------------------

  describe("generateMarkdown", () => {
    it("should generate Markdown from section content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("# My Project");
      expect(markdown).toContain("## Installation");
    });

    it("should trim section content before generating Markdown", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "  # My Project  ");
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("# My Project");
      expect(markdown).not.toContain("  # My Project  ");
    });

    it("should exclude empty sections from generated Markdown", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("installation", "   ");
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).not.toContain("Installation");
      expect(markdown).toContain("# My Project");
    });

    it("should preserve section order in generated Markdown", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
      });

      act(() => {
        result.current.moveSection("usage", "up");
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown.indexOf("## Usage")).toBeLessThan(
        markdown.indexOf("## Installation"),
      );
    });

    it("should generate an empty string when all sections are empty", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "");
        result.current.updateSection("installation", "");
      });

      expect(result.current.generateMarkdown()).toBe("");
    });

    it("should return the same result through the markdown property", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.markdown).toBe(
        result.current.generateMarkdown(),
      );
    });
  });

  // --------------------------------------------------
  // Table of contents
  // --------------------------------------------------

  describe("Table of Contents generation", () => {
    it("should generate a Table of Contents from section headings", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("## Table of Contents");
      expect(markdown).toContain("[Installation](#installation)");
    });

    it("should include nested headings with indentation", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection(
          "installation",
          "## Installation\n\n### Requirements\n\n#### Dependencies",
        );
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("- [Installation](#installation)");
      expect(markdown).toContain("  - [Requirements](#requirements)");
      expect(markdown).toContain(
        "    - [Dependencies](#dependencies)",
      );
    });

    it("should generate unique slugs for duplicate headings", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection(
          "installation",
          "## Installation\n\n## Installation",
        );
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("[Installation](#installation)");
      expect(markdown).toContain("[Installation](#installation-1)");
    });

    it("should generate slugs by removing special characters", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection(
          "installation",
          "## Getting Started! (2026)",
        );
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain(
        "[Getting Started! (2026)](#getting-started-2026)",
      );
    });

    it("should not include headings below level 2", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection(
          "installation",
          "# Main Heading\n\n## Valid Heading",
        );
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).toContain("[Valid Heading](#valid-heading)");
      expect(markdown).not.toContain("[Main Heading]");
    });

    it("should not generate a Table of Contents when there are no eligible headings", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("installation", "Plain text content");
      });

      const markdown = result.current.generateMarkdown();

      expect(markdown).not.toContain("## Table of Contents");
    });

    it("should place the Table of Contents after the first non-empty section", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const markdown = result.current.generateMarkdown();

      const introIndex = markdown.indexOf("# My Project");
      const tocIndex = markdown.indexOf("## Table of Contents");
      const installationIndex = markdown.indexOf("## Installation");

      expect(introIndex).toBeLessThan(tocIndex);
      expect(tocIndex).toBeLessThan(installationIndex);
    });
  });

  // --------------------------------------------------
  // Word count and character count
  // --------------------------------------------------

  describe("Word count", () => {
    it("should calculate word count from generated Markdown", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const expectedWordCount = result.current.markdown
        .trim()
        .split(/\s+/).length;

      expect(result.current.wordCount).toBe(expectedWordCount);
    });

    it("should update word count when section content changes", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialWordCount = result.current.wordCount;

      act(() => {
        result.current.updateSection(
          "intro",
          "# My Project\n\nOne two three four five.",
        );
      });

      expect(result.current.wordCount).not.toBe(initialWordCount);
    });

    it("should return zero when generated Markdown is empty", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "");
        result.current.updateSection("installation", "");
      });

      expect(result.current.wordCount).toBe(0);
    });
  });

  describe("Character count", () => {
    it("should calculate character count from generated Markdown", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      expect(result.current.characterCount).toBe(
        result.current.markdown.length,
      );
    });

    it("should update character count when content changes", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      const initialCount = result.current.characterCount;

      act(() => {
        result.current.updateSection("intro", "Short text");
      });

      expect(result.current.characterCount).not.toBe(initialCount);
      expect(result.current.characterCount).toBe(
        result.current.markdown.length,
      );
    });

    it("should return zero when generated Markdown is empty", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "");
        result.current.updateSection("installation", "");
      });

      expect(result.current.characterCount).toBe(0);
    });
  });

  // --------------------------------------------------
  // Reset builder
  // --------------------------------------------------

  describe("resetBuilder", () => {
    it("should restore the default template", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.setTemplate("open-source");
      });

      expect(result.current.selectedTemplate).toBe("open-source");

      act(() => {
        result.current.resetBuilder();
      });

      expect(result.current.selectedTemplate).toBe("basic");
    });

    it("should restore the default sections", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.addSection("usage");
        result.current.removeSection("installation");
      });

      act(() => {
        result.current.resetBuilder();
      });

      expect(result.current.selectedSectionIds).toEqual([
        "intro",
        "installation",
      ]);
    });

    it("should restore all section default content", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "Custom introduction");
        result.current.updateSection("installation", "Custom installation");
      });

      act(() => {
        result.current.resetBuilder();
      });

      expect(result.current.sections[0].content).toBe(
        mocks.intro.defaultContent,
      );

      expect(result.current.sections[1].content).toBe(
        mocks.installation.defaultContent,
      );
    });

    it("should restore generated Markdown and counts", () => {
      const { result } = renderHook(() => useReadmeBuilder());

      act(() => {
        result.current.updateSection("intro", "Custom content");
      });

      act(() => {
        result.current.resetBuilder();
      });

      expect(result.current.markdown).toBe(
        result.current.generateMarkdown(),
      );

      expect(result.current.wordCount).toBe(
        result.current.markdown.trim().split(/\s+/).length,
      );

      expect(result.current.characterCount).toBe(
        result.current.markdown.length,
      );
    });
  });

