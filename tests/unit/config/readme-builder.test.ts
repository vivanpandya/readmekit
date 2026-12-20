
import { describe, it, expect } from "vitest";

import {
  README_BUILDER_TEMPLATES,
  DEFAULT_README_BUILDER_SETTINGS,
  README_BUILDER_CONFIG,
  getReadmeBuilderTemplateById,
  getReadmeBuilderSections,
  getDefaultReadmeBuilderSections,
} from "@/config/readme-builder";

import { README_SECTIONS } from "@/config/readme-sections";

import type { ReadmeBuilderTemplateId } from "@/config/readme-builder";

describe("README Builder Configuration", () => {
  describe("README_BUILDER_TEMPLATES", () => {
    it("should contain all four predefined templates", () => {
      expect(README_BUILDER_TEMPLATES).toHaveLength(4);
    });

    it("should contain the expected template IDs", () => {
      expect(
        README_BUILDER_TEMPLATES.map((template) => template.id)
      ).toEqual([
        "basic",
        "professional",
        "open-source",
        "full-stack",
      ]);
    });

    it("should have unique template IDs", () => {
      const ids = README_BUILDER_TEMPLATES.map(
        (template) => template.id
      );

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have all required properties", () => {
      README_BUILDER_TEMPLATES.forEach((template) => {
        expect(template.id.trim()).not.toBe("");
        expect(template.name.trim()).not.toBe("");
        expect(template.description.trim()).not.toBe("");
        expect(template.icon.trim()).not.toBe("");
        expect(Array.isArray(template.sectionIds)).toBe(true);
        expect(template.sectionIds.length).toBeGreaterThan(0);
      });
    });

    it("should have unique section IDs within each template", () => {
      README_BUILDER_TEMPLATES.forEach((template) => {
        expect(
          new Set(template.sectionIds).size
        ).toBe(template.sectionIds.length);
      });
    });

    it("should contain the expected section IDs for the basic template", () => {
      const template = getReadmeBuilderTemplateById("basic");

      expect(template?.sectionIds).toEqual([
        "title",
        "overview",
        "features",
        "installation",
        "usage",
        "license",
      ]);
    });

    it("should contain the expected section IDs for the professional template", () => {
      const template = getReadmeBuilderTemplateById("professional");

      expect(template?.sectionIds).toEqual([
        "title",
        "badges",
        "demo",
        "overview",
        "features",
        "tech-stack",
        "installation",
        "usage",
        "screenshots",
        "project-structure",
        "roadmap",
        "license",
        "contact",
      ]);
    });

    it("should contain the expected section IDs for the open-source template", () => {
      const template = getReadmeBuilderTemplateById("open-source");

      expect(template?.sectionIds).toEqual([
        "title",
        "badges",
        "overview",
        "features",
        "tech-stack",
        "installation",
        "usage",
        "tests",
        "contributing",
        "roadmap",
        "acknowledgements",
        "license",
      ]);
    });

    it("should contain the expected section IDs for the full-stack template", () => {
      const template = getReadmeBuilderTemplateById("full-stack");

      expect(template?.sectionIds).toEqual([
        "title",
        "badges",
        "demo",
        "overview",
        "features",
        "tech-stack",
        "installation",
        "environment-variables",
        "usage",
        "api-reference",
        "project-structure",
        "screenshots",
        "tests",
        "roadmap",
        "contributing",
        "license",
        "contact",
      ]);
    });
  });

  describe("DEFAULT_README_BUILDER_SETTINGS", () => {
    it("should have the correct default settings", () => {
      expect(DEFAULT_README_BUILDER_SETTINGS).toEqual({
        defaultTemplate: "professional",
        defaultProjectName: "Project Name",
        defaultDescription: "A short description of your project.",
        allowCustomSections: true,
        allowSectionReordering: true,
        allowSectionEditing: true,
        autoGenerateTableOfContents: false,
      });
    });

    it("should use an existing template as its default", () => {
      expect(
        README_BUILDER_TEMPLATES.some(
          (template) =>
            template.id ===
            DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
        )
      ).toBe(true);
    });
  });

  describe("README_BUILDER_CONFIG", () => {
    it("should have the correct builder title and description", () => {
      expect(README_BUILDER_CONFIG.title).toBe("README Builder");
      expect(README_BUILDER_CONFIG.description).toBe(
        "Create beautiful and professional GitHub README files."
      );
    });

    it("should use README.md as the output filename", () => {
      expect(README_BUILDER_CONFIG.outputFileName).toBe("README.md");
    });

    it("should support Markdown and text exports", () => {
      expect(
        README_BUILDER_CONFIG.supportedExportFormats
      ).toEqual(["md", "txt"]);
    });

    it("should have the correct project name and description limits", () => {
      expect(README_BUILDER_CONFIG.maxProjectNameLength).toBe(100);
      expect(README_BUILDER_CONFIG.maxDescriptionLength).toBe(300);
    });

    it("should use the default settings template", () => {
      expect(README_BUILDER_CONFIG.defaultTemplate).toBe(
        DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
      );
    });
  });

  describe("getReadmeBuilderTemplateById", () => {
    it("should return the correct template for a valid ID", () => {
      const template = getReadmeBuilderTemplateById("basic");

      expect(template).toBeDefined();
      expect(template?.id).toBe("basic");
      expect(template?.name).toBe("Basic README");
    });

    it("should return the exact matching template object", () => {
      const expectedTemplate = README_BUILDER_TEMPLATES[0];

      expect(
        getReadmeBuilderTemplateById(expectedTemplate.id)
      ).toBe(expectedTemplate);
    });

    it("should find every predefined template", () => {
      README_BUILDER_TEMPLATES.forEach((template) => {
        expect(
          getReadmeBuilderTemplateById(template.id)
        ).toBe(template);
      });
    });

    it("should return undefined for an invalid template ID", () => {
      expect(
        getReadmeBuilderTemplateById(
          "invalid" as ReadmeBuilderTemplateId
        )
      ).toBeUndefined();
    });
  });

  describe("getReadmeBuilderSections", () => {
    it.each([
      "basic",
      "professional",
      "open-source",
      "full-stack",
    ] as ReadmeBuilderTemplateId[])(
      "should return the configured sections for the %s template",
      (templateId) => {
        const template = getReadmeBuilderTemplateById(templateId);

        const expectedSections = template!.sectionIds
          .map((sectionId) =>
            README_SECTIONS.find((section) => section.id === sectionId)
          )
          .filter((section) => section !== undefined);

        expect(
          getReadmeBuilderSections(templateId)
        ).toEqual(expectedSections);
      }
    );

    it("should preserve the order of sections defined in the template", () => {
      const template = getReadmeBuilderTemplateById("basic")!;

      const result = getReadmeBuilderSections("basic");

      const expectedIds = template.sectionIds.filter((id) =>
        README_SECTIONS.some((section) => section.id === id)
      );

      expect(result.map((section) => section.id)).toEqual(expectedIds);
    });

    it("should return an empty array for an invalid template ID", () => {
      expect(
        getReadmeBuilderSections(
          "invalid" as ReadmeBuilderTemplateId
        )
      ).toEqual([]);
    });

    it("should return only sections that exist in README_SECTIONS", () => {
      README_BUILDER_TEMPLATES.forEach((template) => {
        const result = getReadmeBuilderSections(template.id);

        result.forEach((section) => {
          expect(
            README_SECTIONS.some(
              (existingSection) => existingSection.id === section.id
            )
          ).toBe(true);
        });
      });
    });
  });

  describe("getDefaultReadmeBuilderSections", () => {
    it("should return the sections of the default template", () => {
      expect(getDefaultReadmeBuilderSections()).toEqual(
        getReadmeBuilderSections(
          DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
        )
      );
    });

    it("should return an array of sections", () => {
      const sections = getDefaultReadmeBuilderSections();

      expect(Array.isArray(sections)).toBe(true);
    });

    it("should return the professional template sections by default", () => {
      expect(getDefaultReadmeBuilderSections()).toEqual(
        getReadmeBuilderSections("professional")
      );
    });
  });
});