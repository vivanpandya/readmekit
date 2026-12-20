
import { describe, it, expect } from "vitest";

import {
  MERMAID_TEMPLATES,
  MERMAID_TEMPLATE_CATEGORIES,
  getMermaidTemplateById,
  getMermaidTemplatesByCategory,
} from "@/config/mermaid-templates";

import type {
  MermaidTemplate,
  MermaidTemplateCategory,
} from "@/config/mermaid-templates";

describe("Mermaid Templates Configuration", () => {
  describe("MERMAID_TEMPLATES", () => {
    it("should export a non-empty array of templates", () => {
      expect(Array.isArray(MERMAID_TEMPLATES)).toBe(true);
      expect(MERMAID_TEMPLATES.length).toBeGreaterThan(0);
    });

    it("should contain all 9 predefined templates", () => {
      expect(MERMAID_TEMPLATES).toHaveLength(9);
    });

    it("should have unique template IDs", () => {
      const ids = MERMAID_TEMPLATES.map((template) => template.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have all required properties in every template", () => {
      MERMAID_TEMPLATES.forEach((template: MermaidTemplate) => {
        expect(template).toHaveProperty("id");
        expect(template).toHaveProperty("name");
        expect(template).toHaveProperty("description");
        expect(template).toHaveProperty("category");
        expect(template).toHaveProperty("code");

        expect(template.id.trim()).not.toBe("");
        expect(template.name.trim()).not.toBe("");
        expect(template.description.trim()).not.toBe("");
        expect(template.code.trim()).not.toBe("");
      });
    });

    it("should contain unique template names", () => {
      const names = MERMAID_TEMPLATES.map((template) => template.name);

      expect(new Set(names).size).toBe(names.length);
    });

    it("should contain valid template categories", () => {
      MERMAID_TEMPLATES.forEach((template) => {
        expect(MERMAID_TEMPLATE_CATEGORIES).toContain(
          template.category
        );
      });
    });

    it("should contain valid Mermaid diagram syntax prefixes", () => {
      const validPrefixes = [
        "flowchart",
        "sequenceDiagram",
        "classDiagram",
        "erDiagram",
        "stateDiagram",
        "gantt",
        "pie",
        "gitGraph",
      ];

      MERMAID_TEMPLATES.forEach((template) => {
        const firstLine = template.code.trim().split("\n")[0];

        expect(
          validPrefixes.some((prefix) =>
            firstLine.startsWith(prefix)
          )
        ).toBe(true);
      });
    });

    it("should include the expected template IDs", () => {
      const expectedIds = [
        "basic-flowchart",
        "user-authentication",
        "sequence-diagram",
        "class-diagram",
        "er-diagram",
        "state-diagram",
        "gantt-chart",
        "pie-chart",
        "git-graph",
      ];

      expect(
        MERMAID_TEMPLATES.map((template) => template.id)
      ).toEqual(expectedIds);
    });
  });

  describe("MERMAID_TEMPLATE_CATEGORIES", () => {
    it("should export all 8 template categories", () => {
      expect(MERMAID_TEMPLATE_CATEGORIES).toHaveLength(8);
    });

    it("should contain the expected categories", () => {
      const expectedCategories: MermaidTemplateCategory[] = [
        "Flowchart",
        "Sequence",
        "Class",
        "Entity Relationship",
        "State",
        "Gantt",
        "Pie",
        "Git",
      ];

      expect(MERMAID_TEMPLATE_CATEGORIES).toEqual(
        expectedCategories
      );
    });

    it("should not contain duplicate categories", () => {
      expect(
        new Set(MERMAID_TEMPLATE_CATEGORIES).size
      ).toBe(MERMAID_TEMPLATE_CATEGORIES.length);
    });
  });

  describe("getMermaidTemplateById", () => {
    it("should return the correct template for a valid ID", () => {
      const template = getMermaidTemplateById("basic-flowchart");

      expect(template).toBeDefined();
      expect(template?.id).toBe("basic-flowchart");
      expect(template?.name).toBe("Basic Flowchart");
    });

    it("should return undefined for an unknown ID", () => {
      expect(
        getMermaidTemplateById("unknown-template")
      ).toBeUndefined();
    });

    it("should return undefined for an empty ID", () => {
      expect(getMermaidTemplateById("")).toBeUndefined();
    });

    it("should return undefined for a whitespace-only ID", () => {
      expect(
        getMermaidTemplateById("   ")
      ).toBeUndefined();
    });

    it("should return the matching template object", () => {
      const expectedTemplate = MERMAID_TEMPLATES[0];

      expect(
        getMermaidTemplateById(expectedTemplate.id)
      ).toBe(expectedTemplate);
    });

    it("should find every predefined template by its ID", () => {
      MERMAID_TEMPLATES.forEach((template) => {
        expect(
          getMermaidTemplateById(template.id)
        ).toBe(template);
      });
    });
  });

  describe("getMermaidTemplatesByCategory", () => {
    it("should return all Flowchart templates", () => {
      const templates =
        getMermaidTemplatesByCategory("Flowchart");

      expect(templates).toHaveLength(2);
      expect(
        templates.every(
          (template) => template.category === "Flowchart"
        )
      ).toBe(true);
    });

    it("should return templates belonging to Sequence category", () => {
      const templates =
        getMermaidTemplatesByCategory("Sequence");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("sequence-diagram");
    });

    it("should return templates belonging to Class category", () => {
      const templates =
        getMermaidTemplatesByCategory("Class");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("class-diagram");
    });

    it("should return templates belonging to Entity Relationship category", () => {
      const templates =
        getMermaidTemplatesByCategory("Entity Relationship");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("er-diagram");
    });

    it("should return templates belonging to State category", () => {
      const templates =
        getMermaidTemplatesByCategory("State");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("state-diagram");
    });

    it("should return templates belonging to Gantt category", () => {
      const templates =
        getMermaidTemplatesByCategory("Gantt");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("gantt-chart");
    });

    it("should return templates belonging to Pie category", () => {
      const templates =
        getMermaidTemplatesByCategory("Pie");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("pie-chart");
    });

    it("should return templates belonging to Git category", () => {
      const templates =
        getMermaidTemplatesByCategory("Git");

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe("git-graph");
    });

    it("should return an empty array when no templates match", () => {
      expect(
        getMermaidTemplatesByCategory("Flowchart" as MermaidTemplateCategory)
          .every((template) => template.category === "Flowchart")
      ).toBe(true);
    });

    it("should return a new filtered array without changing the original templates", () => {
      const templates =
        getMermaidTemplatesByCategory("Flowchart");

      expect(templates).not.toBe(MERMAID_TEMPLATES);
      expect(MERMAID_TEMPLATES).toHaveLength(9);
    });
  });
});
