
import { describe, it, expect } from "vitest";

import {
  TOOLS,
  TOOL_CATEGORIES,
  getToolById,
  getToolByHref,
  getToolsByCategory,
  getFeaturedTools,
  searchTools,
} from "@/config/tools";

import type { ToolCategory } from "@/config/tools";

describe("Tools Configuration", () => {
  describe("TOOLS", () => {
    it("should contain all six predefined tools", () => {
      expect(TOOLS).toHaveLength(6);
    });

    it("should contain the expected tool IDs in order", () => {
      expect(TOOLS.map((tool) => tool.id)).toEqual([
        "docx-to-readme",
        "split-readme",
        "readme-builder",
        "table-generator",
        "mermaid-editor",
        "readme-formatter",
      ]);
    });

    it("should have unique tool IDs", () => {
      const ids = TOOLS.map((tool) => tool.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("should have all required properties", () => {
      TOOLS.forEach((tool) => {
        expect(tool.id.trim()).not.toBe("");
        expect(tool.name.trim()).not.toBe("");
        expect(tool.description.trim()).not.toBe("");
        expect(tool.href.trim()).not.toBe("");
        expect(tool.keywords.length).toBeGreaterThan(0);
        expect(typeof tool.icon).toBe("function");
      });
    });

    it("should have unique tool URLs", () => {
      const hrefs = TOOLS.map((tool) => tool.href);

      expect(new Set(hrefs).size).toBe(hrefs.length);
    });

    it("should use valid tool categories", () => {
      TOOLS.forEach((tool) => {
        expect(TOOL_CATEGORIES).toContain(tool.category);
      });
    });

    it("should have all tool URLs starting with /tools/", () => {
      TOOLS.forEach((tool) => {
        expect(tool.href.startsWith("/tools/")).toBe(true);
      });
    });

    it("should mark only the expected tools as featured", () => {
      const featuredTools = TOOLS.filter((tool) => tool.featured);

      expect(featuredTools.map((tool) => tool.id)).toEqual([
        "docx-to-readme",
        "readme-builder",
      ]);
    });

    it("should mark Mermaid Editor as new", () => {
      const newTools = TOOLS.filter((tool) => tool.isNew);

      expect(newTools.map((tool) => tool.id)).toEqual([
        "mermaid-editor",
      ]);
    });

    it("should contain the expected tool descriptions", () => {
      expect(getToolById("docx-to-readme")?.description).toBe(
        "Convert Word documents into clean, GitHub-ready Markdown files."
      );

      expect(getToolById("readme-builder")?.description).toBe(
        "Build professional GitHub README files using customizable sections."
      );
    });
  });

  describe("TOOL_CATEGORIES", () => {
    it("should contain all four tool categories", () => {
      expect(TOOL_CATEGORIES).toHaveLength(4);
    });

    it("should contain the expected categories in order", () => {
      const expectedCategories: ToolCategory[] = [
        "Conversion",
        "Editing",
        "Generation",
        "Formatting",
      ];

      expect(TOOL_CATEGORIES).toEqual(expectedCategories);
    });

    it("should not contain duplicate categories", () => {
      expect(new Set(TOOL_CATEGORIES).size).toBe(
        TOOL_CATEGORIES.length
      );
    });
  });

  describe("getToolById", () => {
    it("should return the correct tool for a valid ID", () => {
      const tool = getToolById("docx-to-readme");

      expect(tool).toBeDefined();
      expect(tool?.id).toBe("docx-to-readme");
      expect(tool?.name).toBe("DOCX to README");
    });

    it("should return the exact matching tool object", () => {
      const expectedTool = TOOLS[0];

      expect(getToolById(expectedTool.id)).toBe(expectedTool);
    });

    it("should find every predefined tool by ID", () => {
      TOOLS.forEach((tool) => {
        expect(getToolById(tool.id)).toBe(tool);
      });
    });

    it("should return undefined for an unknown ID", () => {
      expect(getToolById("unknown-tool")).toBeUndefined();
    });

    it("should return undefined for an empty ID", () => {
      expect(getToolById("")).toBeUndefined();
    });
  });

  describe("getToolByHref", () => {
    it("should return the correct tool for a valid href", () => {
      const tool = getToolByHref("/tools/readme-builder");

      expect(tool).toBeDefined();
      expect(tool?.id).toBe("readme-builder");
      expect(tool?.name).toBe("README Builder");
    });

    it("should return the exact matching tool object", () => {
      const expectedTool = TOOLS[0];

      expect(getToolByHref(expectedTool.href)).toBe(expectedTool);
    });

    it("should find every predefined tool by href", () => {
      TOOLS.forEach((tool) => {
        expect(getToolByHref(tool.href)).toBe(tool);
      });
    });

    it("should return undefined for an unknown href", () => {
      expect(
        getToolByHref("/tools/unknown")
      ).toBeUndefined();
    });

    it("should return undefined for an empty href", () => {
      expect(getToolByHref("")).toBeUndefined();
    });
  });

  describe("getToolsByCategory", () => {
    it("should return DOCX to README for Conversion", () => {
      const tools = getToolsByCategory("Conversion");

      expect(tools.map((tool) => tool.id)).toEqual([
        "docx-to-readme",
      ]);
    });

    it("should return Split README for Editing", () => {
      const tools = getToolsByCategory("Editing");

      expect(tools.map((tool) => tool.id)).toEqual([
        "split-readme",
      ]);
    });

    it("should return all Generation tools", () => {
      const tools = getToolsByCategory("Generation");

      expect(tools.map((tool) => tool.id)).toEqual([
        "readme-builder",
        "table-generator",
        "mermaid-editor",
      ]);
    });

    it("should return README Formatter for Formatting", () => {
      const tools = getToolsByCategory("Formatting");

      expect(tools.map((tool) => tool.id)).toEqual([
        "readme-formatter",
      ]);
    });

    it("should return only tools belonging to the requested category", () => {
      TOOL_CATEGORIES.forEach((category) => {
        const tools = getToolsByCategory(category);

        tools.forEach((tool) => {
          expect(tool.category).toBe(category);
        });
      });
    });

    it("should return a new filtered array without modifying TOOLS", () => {
      const tools = getToolsByCategory("Generation");

      expect(tools).not.toBe(TOOLS);
      expect(TOOLS).toHaveLength(6);
    });
  });

  describe("getFeaturedTools", () => {
    it("should return all featured tools", () => {
      const featuredTools = getFeaturedTools();

      expect(featuredTools.map((tool) => tool.id)).toEqual([
        "docx-to-readme",
        "readme-builder",
      ]);
    });

    it("should return only tools marked as featured", () => {
      getFeaturedTools().forEach((tool) => {
        expect(tool.featured).toBe(true);
      });
    });

    it("should return a new filtered array", () => {
      expect(getFeaturedTools()).not.toBe(TOOLS);
    });
  });

  describe("searchTools", () => {
    it("should return all tools when the query is empty", () => {
      expect(searchTools("")).toEqual(TOOLS);
    });

    it("should return all tools when the query contains only whitespace", () => {
      expect(searchTools("   ")).toEqual(TOOLS);
    });

    it("should search tools by name", () => {
      const results = searchTools("README Builder");

      expect(results.map((tool) => tool.id)).toEqual([
        "readme-builder",
      ]);
    });

    it("should search tools by description", () => {
      const results = searchTools("browser");

      expect(results.map((tool) => tool.id)).toEqual([
        "mermaid-editor",
      ]);
    });

    it("should search tools by category", () => {
      const results = searchTools("Generation");

      expect(results.map((tool) => tool.id)).toEqual([
        "readme-builder",
        "table-generator",
        "mermaid-editor",
      ]);
    });

    it("should search tools by keywords", () => {
      const results = searchTools("flowchart");

      expect(results.map((tool) => tool.id)).toEqual([
        "mermaid-editor",
      ]);
    });

    it("should perform case-insensitive searches", () => {
      expect(searchTools("MERMAID")).toEqual(
        searchTools("mermaid")
      );
    });

    it("should trim whitespace around the query", () => {
      expect(searchTools("  mermaid  ")).toEqual(
        searchTools("mermaid")
      );
    });

    it("should return multiple matching tools when applicable", () => {
      const results = searchTools("markdown");

      expect(results.length).toBeGreaterThan(1);
      results.forEach((tool) => {
        const searchableContent = [
          tool.name,
          tool.description,
          tool.category,
          ...tool.keywords,
        ]
          .join(" ")
          .toLowerCase();

        expect(searchableContent).toContain("markdown");
      });
    });

    it("should return an empty array when no tool matches", () => {
      expect(searchTools("nonexistent-query")).toEqual([]);
    });

    it("should not modify the original TOOLS array", () => {
      searchTools("mermaid");

      expect(TOOLS).toHaveLength(6);
    });
  });
});
