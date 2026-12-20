
import {
  README_SECTIONS,
  type ReadmeSection,
} from "@/config/readme-sections";

export type ReadmeBuilderTemplateId =
  | "basic"
  | "professional"
  | "open-source"
  | "full-stack";

export interface ReadmeBuilderTemplate {
  id: ReadmeBuilderTemplateId;
  name: string;
  description: string;
  icon: string;
  sectionIds: string[];
}

export interface ReadmeBuilderSettings {
  defaultTemplate: ReadmeBuilderTemplateId;
  defaultProjectName: string;
  defaultDescription: string;
  allowCustomSections: boolean;
  allowSectionReordering: boolean;
  allowSectionEditing: boolean;
  autoGenerateTableOfContents: boolean;
}

export const README_BUILDER_TEMPLATES: ReadmeBuilderTemplate[] = [
  {
    id: "basic",
    name: "Basic README",
    description: "A clean and simple README for small projects.",
    icon: "FileText",
    sectionIds: [
      "title",
      "overview",
      "features",
      "installation",
      "usage",
      "license",
    ],
  },
  {
    id: "professional",
    name: "Professional README",
    description: "A detailed README for professional projects and portfolios.",
    icon: "BriefcaseBusiness",
    sectionIds: [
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
    ],
  },
  {
    id: "open-source",
    name: "Open Source README",
    description: "A contributor-friendly README for open-source repositories.",
    icon: "GitBranch",
    sectionIds: [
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
    ],
  },
  {
    id: "full-stack",
    name: "Full Stack Project",
    description: "A comprehensive README for full-stack applications.",
    icon: "Layers",
    sectionIds: [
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
    ],
  },
];

export const DEFAULT_README_BUILDER_SETTINGS: ReadmeBuilderSettings = {
  defaultTemplate: "professional",
  defaultProjectName: "Project Name",
  defaultDescription: "A short description of your project.",
  allowCustomSections: true,
  allowSectionReordering: true,
  allowSectionEditing: true,
  autoGenerateTableOfContents: false,
};

export const README_BUILDER_CONFIG = {
  title: "README Builder",
  description: "Create beautiful and professional GitHub README files.",
  outputFileName: "README.md",
  supportedExportFormats: ["md", "txt"] as const,
  maxProjectNameLength: 100,
  maxDescriptionLength: 300,
  defaultTemplate: DEFAULT_README_BUILDER_SETTINGS.defaultTemplate,
};

export const getReadmeBuilderTemplateById = (
  id: ReadmeBuilderTemplateId
): ReadmeBuilderTemplate | undefined => {
  return README_BUILDER_TEMPLATES.find((template) => template.id === id);
};

export const getReadmeBuilderSections = (
  templateId: ReadmeBuilderTemplateId
): ReadmeSection[] => {
  const template = getReadmeBuilderTemplateById(templateId);

  if (!template) {
    return [];
  }

  return template.sectionIds
    .map((sectionId) =>
      README_SECTIONS.find((section) => section.id === sectionId)
    )
    .filter((section): section is ReadmeSection => section !== undefined);
};

export const getDefaultReadmeBuilderSections = (): ReadmeSection[] => {
  return getReadmeBuilderSections(
    DEFAULT_README_BUILDER_SETTINGS.defaultTemplate
  );
};
