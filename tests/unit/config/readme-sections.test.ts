
import { describe, it, expect } from "vitest";

import {
  README_SECTIONS,
  README_SECTION_CATEGORIES,
  getReadmeSectionById,
  getReadmeSectionsByCategory,
} from "@/config/readme-sections";

import type { ReadmeSectionCategory } from "@/config/readme-sections";

describe("README Sections Configuration", () => {
  describe("README_SECTIONS", () => {
    it("should contain all 18 predefined README sections", () => {
      expect(README_SECTIONS).toHaveLength(18);
    });

    it("should have unique section IDs", () => {
      const ids = README_SECTIONS.map((section) => section.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should contain all required section properties", () => {
      README_SECTIONS.forEach((section) => {
        expect(section.id.trim()).not.toBe("");
        expect(section.title.trim()).not.toBe("");
        expect(section.description.trim()).not.toBe("");
        expect(section.category.trim()).not.toBe("");
        expect(typeof section.defaultContent).toBe("string");
      });
    });

    it("should have non-empty default content for every section", () => {
      README_SECTIONS.forEach((section) => {
        expect(section.defaultContent.trim()).not.toBe("");
      });
    });

    it("should contain only valid section categories", () => {
      README_SECTIONS.forEach((section) => {
        expect(README_SECTION_CATEGORIES).toContain(section.category);
      });
    });

    it("should have Project Title as the first section", () => {
      expect(README_SECTIONS[0].id).toBe("title");
      expect(README_SECTIONS[0].title).toBe("Project Title");
    });

    it("should mark only the Project Title section as required", () => {
      const requiredSections = README_SECTIONS.filter(
        (section) => section.required === true
      );

      expect(requiredSections).toHaveLength(1);
      expect(requiredSections[0].id).toBe("title");
    });

    it("should preserve the expected section order", () => {
      expect(README_SECTIONS.map((section) => section.id)).toEqual([
        "title",
        "badges",
        "demo",
        "overview",
        "features",
        "tech-stack",
        "installation",
        "usage",
        "project-structure",
        "environment-variables",
        "api-reference",
        "screenshots",
        "roadmap",
        "contributing",
        "tests",
        "license",
        "acknowledgements",
        "contact",
      ]);
    });

    it("should include valid Markdown content in the Project Title section", () => {
      const section = README_SECTIONS.find(
        (item) => item.id === "title"
      );

      expect(section?.defaultContent).toContain("# Project Name");
      expect(section?.defaultContent).toContain("A short and meaningful description");
    });

    it("should include installation instructions in the Installation section", () => {
      const section = README_SECTIONS.find(
        (item) => item.id === "installation"
      );

      expect(section?.defaultContent).toContain("git clone");
      expect(section?.defaultContent).toContain("cd repository");
      expect(section?.defaultContent).toContain("npm install");
    });

    it("should include API endpoint examples in the API Reference section", () => {
      const section = README_SECTIONS.find(
        (item) => item.id === "api-reference"
      );

      expect(section?.defaultContent).toContain("/api/resource");
      expect(section?.defaultContent).toContain("GET");
      expect(section?.defaultContent).toContain("POST");
    });

    it("should include contribution instructions in the Contributing section", () => {
      const section = README_SECTIONS.find(
        (item) => item.id === "contributing"
      );

      expect(section?.defaultContent).toContain("Fork the repository");
      expect(section?.defaultContent).toContain("Pull Request");
    });
  });

  describe("README_SECTION_CATEGORIES", () => {
    it("should contain all five predefined categories", () => {
      expect(README_SECTION_CATEGORIES).toHaveLength(5);
    });

    it("should contain the expected categories in order", () => {
      const expectedCategories: ReadmeSectionCategory[] = [
        "Introduction",
        "Project Details",
        "Technical",
        "Community",
        "Other",
      ];

      expect(README_SECTION_CATEGORIES).toEqual(expectedCategories);
    });

    it("should not contain duplicate categories", () => {
      expect(
        new Set(README_SECTION_CATEGORIES).size
      ).toBe(README_SECTION_CATEGORIES.length);
    });
  });

  describe("getReadmeSectionById", () => {
    it("should return the correct section for a valid ID", () => {
      const section = getReadmeSectionById("title");

      expect(section).toBeDefined();
      expect(section?.id).toBe("title");
      expect(section?.title).toBe("Project Title");
    });

    it("should return the exact matching section object", () => {
      const expectedSection = README_SECTIONS[0];

      expect(
        getReadmeSectionById(expectedSection.id)
      ).toBe(expectedSection);
    });

    it("should find every predefined section by its ID", () => {
      README_SECTIONS.forEach((section) => {
        expect(getReadmeSectionById(section.id)).toBe(section);
      });
    });

    it("should return undefined for an unknown section ID", () => {
      expect(
        getReadmeSectionById("unknown-section")
      ).toBeUndefined();
    });

    it("should return undefined for an empty ID", () => {
      expect(getReadmeSectionById("")).toBeUndefined();
    });

    it("should return undefined for a whitespace-only ID", () => {
      expect(getReadmeSectionById("   ")).toBeUndefined();
    });
  });

  describe("getReadmeSectionsByCategory", () => {
    it("should return all Introduction sections", () => {
      const sections = getReadmeSectionsByCategory("Introduction");

      expect(sections.map((section) => section.id)).toEqual([
        "title",
        "badges",
        "demo",
        "overview",
      ]);
    });

    it("should return all Project Details sections", () => {
      const sections = getReadmeSectionsByCategory("Project Details");

      expect(sections.map((section) => section.id)).toEqual([
        "features",
        "screenshots",
        "roadmap",
      ]);
    });

    it("should return all Technical sections", () => {
      const sections = getReadmeSectionsByCategory("Technical");

      expect(sections.map((section) => section.id)).toEqual([
        "tech-stack",
        "installation",
        "usage",
        "project-structure",
        "environment-variables",
        "api-reference",
        "tests",
      ]);
    });

    it("should return all Community sections", () => {
      const sections = getReadmeSectionsByCategory("Community");

      expect(sections.map((section) => section.id)).toEqual([
        "contributing",
        "acknowledgements",
      ]);
    });

    it("should return all Other sections", () => {
      const sections = getReadmeSectionsByCategory("Other");

      expect(sections.map((section) => section.id)).toEqual([
        "license",
        "contact",
      ]);
    });

    it("should return only sections belonging to the requested category", () => {
      README_SECTION_CATEGORIES.forEach((category) => {
        const sections = getReadmeSectionsByCategory(category);

        sections.forEach((section) => {
          expect(section.category).toBe(category);
        });
      });
    });

    it("should return a new filtered array without modifying the original sections", () => {
      const sections = getReadmeSectionsByCategory("Introduction");

      expect(sections).not.toBe(README_SECTIONS);
      expect(README_SECTIONS).toHaveLength(18);
    });

    it("should return sections in their original configuration order", () => {
      const sections = getReadmeSectionsByCategory("Technical");

      const expectedSections = README_SECTIONS.filter(
        (section) => section.category === "Technical"
      );

      expect(sections).toEqual(expectedSections);
    });
  });
});
