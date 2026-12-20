
"use client";

import { useCallback, useMemo, useState } from "react";

import {
  README_SECTIONS,
  type ReadmeSection,
} from "@/config/readme-sections";

import {
  README_BUILDER_TEMPLATES,
  DEFAULT_README_BUILDER_SETTINGS,
  getReadmeBuilderSections,
  type ReadmeBuilderTemplateId,
} from "@/config/readme-builder";

export interface ReadmeBuilderSectionItem {
  section: ReadmeSection;
  content: string;
}

export interface UseReadmeBuilderReturn {
  selectedTemplate: ReadmeBuilderTemplateId;
  sections: ReadmeBuilderSectionItem[];
  selectedSectionIds: string[];
  markdown: string;
  wordCount: number;
  characterCount: number;

  setTemplate: (templateId: ReadmeBuilderTemplateId) => void;
  addSection: (sectionId: string) => void;
  removeSection: (sectionId: string) => void;
  updateSection: (sectionId: string, content: string) => void;
  resetSection: (sectionId: string) => void;
  reorderSections: (sections: ReadmeBuilderSectionItem[]) => void;
  moveSection: (
    sectionId: string,
    direction: "up" | "down"
  ) => void;
  generateMarkdown: () => string;
  resetBuilder: () => void;
}

const createInitialSections = (
  templateId: ReadmeBuilderTemplateId
): ReadmeBuilderSectionItem[] => {
  return getReadmeBuilderSections(templateId).map((section) => ({
    section,
    content: section.defaultContent,
  }));
};

const generateSlug = (heading: string): string => {
  return heading
    .toLowerCase()
    .trim()
    .replace(/[`~!@#$%^&*()=+[{\]}\\|;:'",.<>/?]/g, "")
    .replace(/\s+/g, "-");
};

const generateTableOfContents = (
  sections: ReadmeBuilderSectionItem[]
): string => {
  const headings: { title: string; level: number }[] = [];

  for (const item of sections) {
    const lines = item.content.split("\n");

    for (const line of lines) {
      const match = line.match(/^(#{2,6})\s+(.+)$/);

      if (match) {
        headings.push({
          title: match[2].trim(),
          level: match[1].length,
        });
      }
    }
  }

  if (headings.length === 0) return "";

  const slugCounts: Record<string, number> = {};

  const entries = headings.map((heading) => {
    const baseSlug = generateSlug(heading.title);
    const count = slugCounts[baseSlug] ?? 0;

    slugCounts[baseSlug] = count + 1;

    const slug = count > 0 ? `${baseSlug}-${count}` : baseSlug;
    const indentation = "  ".repeat(heading.level - 2);

    return `${indentation}- [${heading.title}](#${slug})`;
  });

  return `## Table of Contents\n\n${entries.join("\n")}`;
};

export function useReadmeBuilder(): UseReadmeBuilderReturn {
  const defaultTemplate =
    DEFAULT_README_BUILDER_SETTINGS.defaultTemplate;

  const [selectedTemplate, setSelectedTemplate] =
    useState<ReadmeBuilderTemplateId>(defaultTemplate);

  const [sections, setSections] = useState<ReadmeBuilderSectionItem[]>(
    () => createInitialSections(defaultTemplate)
  );

  const selectedSectionIds = useMemo(
    () => sections.map((item) => item.section.id),
    [sections]
  );

  const generateMarkdown = useCallback((): string => {
    const content = sections
      .map((item) => item.content.trim())
      .filter(Boolean);

    if (!DEFAULT_README_BUILDER_SETTINGS.autoGenerateTableOfContents) {
      return content.join("\n\n");
    }

    const toc = generateTableOfContents(sections);

    if (!toc) return content.join("\n\n");

    const firstSection = content[0] ?? "";
    const remainingSections = content.slice(1);

    return [
      firstSection,
      toc,
      ...remainingSections,
    ]
      .filter(Boolean)
      .join("\n\n");
  }, [sections]);

  const markdown = useMemo(
    () => generateMarkdown(),
    [generateMarkdown]
  );

  const wordCount = useMemo(() => {
    const trimmed = markdown.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [markdown]);

  const characterCount = markdown.length;

  const setTemplate = useCallback(
    (templateId: ReadmeBuilderTemplateId) => {
      const templateExists = README_BUILDER_TEMPLATES.some(
        (template) => template.id === templateId
      );

      if (!templateExists) return;

      setSelectedTemplate(templateId);
      setSections(createInitialSections(templateId));
    },
    []
  );

  const addSection = useCallback((sectionId: string) => {
    setSections((previous) => {
      const alreadyExists = previous.some(
        (item) => item.section.id === sectionId
      );

      if (alreadyExists) return previous;

      const section = README_SECTIONS.find(
        (item) => item.id === sectionId
      );

      if (!section) return previous;

      return [
        ...previous,
        {
          section,
          content: section.defaultContent,
        },
      ];
    });
  }, []);

  const removeSection = useCallback((sectionId: string) => {
    setSections((previous) =>
      previous.filter(
        (item) =>
          item.section.id !== sectionId ||
          item.section.required
      )
    );
  }, []);

  const updateSection = useCallback(
    (sectionId: string, content: string) => {
      setSections((previous) =>
        previous.map((item) =>
          item.section.id === sectionId
            ? { ...item, content }
            : item
        )
      );
    },
    []
  );

  const resetSection = useCallback((sectionId: string) => {
    setSections((previous) =>
      previous.map((item) =>
        item.section.id === sectionId
          ? {
              ...item,
              content: item.section.defaultContent,
            }
          : item
      )
    );
  }, []);

  const reorderSections = useCallback(
    (updatedSections: ReadmeBuilderSectionItem[]) => {
      setSections(updatedSections);
    },
    []
  );

  const moveSection = useCallback(
    (sectionId: string, direction: "up" | "down") => {
      setSections((previous) => {
        const currentIndex = previous.findIndex(
          (item) => item.section.id === sectionId
        );

        if (currentIndex === -1) return previous;

        const targetIndex =
          direction === "up"
            ? currentIndex - 1
            : currentIndex + 1;

        if (
          targetIndex < 0 ||
          targetIndex >= previous.length
        ) {
          return previous;
        }

        const updated = [...previous];

        [updated[currentIndex], updated[targetIndex]] = [
          updated[targetIndex],
          updated[currentIndex],
        ];

        return updated;
      });
    },
    []
  );

  const resetBuilder = useCallback(() => {
    setSelectedTemplate(defaultTemplate);
    setSections(createInitialSections(defaultTemplate));
  }, [defaultTemplate]);

  return {
    selectedTemplate,
    sections,
    selectedSectionIds,
    markdown,
    wordCount,
    characterCount,
    setTemplate,
    addSection,
    removeSection,
    updateSection,
    resetSection,
    reorderSections,
    moveSection,
    generateMarkdown,
    resetBuilder,
  };
}

export default useReadmeBuilder;
