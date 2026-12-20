
import type { ReadmeSection } from "@/config/readme-sections";
import type { ReadmeBuilderTemplateId } from "@/config/readme-builder";

// =========================================
// README BUILDER - SHARED TYPES
// =========================================

// -----------------------------------------
// Section Item
// -----------------------------------------

export interface ReadmeBuilderSectionItem {
  section: ReadmeSection;
  content: string;
}

// -----------------------------------------
// Template
// -----------------------------------------

export type { ReadmeBuilderTemplateId };

// -----------------------------------------
// Section Editor
// -----------------------------------------

export interface SectionEditorProps {
  section: ReadmeSection;
  content: string;
  onChange: (content: string) => void;
  onRemove?: (sectionId: string) => void;
  onReset?: (sectionId: string) => void;
  onMoveUp?: (sectionId: string) => void;
  onMoveDown?: (sectionId: string) => void;
  disabled?: boolean;
  className?: string;
}

// -----------------------------------------
// Section Item Component
// -----------------------------------------

export interface SectionItemProps {
  section: ReadmeSection;
  selected?: boolean;
  onToggle: (sectionId: string) => void;
  disabled?: boolean;
  showCategory?: boolean;
  showDescription?: boolean;
  className?: string;
}

// -----------------------------------------
// Section Library
// -----------------------------------------

export interface SectionLibraryProps {
  selectedSectionIds: string[];
  onSelectionChange: (sectionIds: string[]) => void;
  disabled?: boolean;
  className?: string;
}

// -----------------------------------------
// Section List
// -----------------------------------------

export interface SectionListProps {
  items: ReadmeBuilderSectionItem[];
  onChange: (items: ReadmeBuilderSectionItem[]) => void;
  onEdit?: (sectionId: string) => void;
  disabled?: boolean;
  className?: string;
}

// -----------------------------------------
// Builder Hook
// -----------------------------------------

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

  updateSection: (
    sectionId: string,
    content: string
  ) => void;

  resetSection: (sectionId: string) => void;

  reorderSections: (
    sections: ReadmeBuilderSectionItem[]
  ) => void;

  moveSection: (
    sectionId: string,
    direction: "up" | "down"
  ) => void;

  generateMarkdown: () => string;
  resetBuilder: () => void;
}

// -----------------------------------------
// Builder Configuration
// -----------------------------------------

export interface ReadmeBuilderState {
  selectedTemplate: ReadmeBuilderTemplateId;
  sections: ReadmeBuilderSectionItem[];
}

// -----------------------------------------
// Feature Constants
// -----------------------------------------

export const README_BUILDER_DEFAULT_FILENAME = "README.md";

export const README_BUILDER_MAX_SECTIONS = 50;

export const README_BUILDER_DEFAULT_TEMPLATE: ReadmeBuilderTemplateId =
  "professional";
