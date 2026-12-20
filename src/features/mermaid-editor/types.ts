
/* =========================================
   MERMAID EDITOR - SHARED TYPES
========================================= */

// -----------------------------------------
// Mermaid Rendering
// -----------------------------------------

export type MermaidStatus =
  | "idle"
  | "rendering"
  | "success"
  | "error";

export type MermaidTheme =
  | "dark"
  | "default"
  | "forest"
  | "neutral";

export type MermaidSecurityLevel =
  | "strict"
  | "loose"
  | "antiscript"
  | "sandbox";

export type MermaidCurve =
  | "basis"
  | "linear"
  | "cardinal"
  | "step";

// -----------------------------------------
// Mermaid Configuration
// -----------------------------------------

export interface MermaidFlowchartOptions {
  curve?: MermaidCurve;
  nodeSpacing?: number;
  rankSpacing?: number;
}

export interface MermaidOptions {
  theme?: MermaidTheme;
  securityLevel?: MermaidSecurityLevel;
  flowchart?: MermaidFlowchartOptions;
}

// -----------------------------------------
// Diagram Rendering Result
// -----------------------------------------

export interface MermaidRenderResult {
  svg: string;
  status: MermaidStatus;
  error: string | null;
}

// -----------------------------------------
// Mermaid Hook
// -----------------------------------------

export interface UseMermaidReturn extends MermaidRenderResult {
  renderDiagram: () => Promise<void>;
  resetDiagram: () => void;
}

// -----------------------------------------
// Diagram Editor Component
// -----------------------------------------

export interface DiagramEditorProps {
  value: string;
  onChange: (value: string) => void;
  onReset?: () => void;
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

// -----------------------------------------
// Diagram Export
// -----------------------------------------

export type DiagramExportFormat = "svg" | "png" | "mmd";

export interface DiagramExportProps {
  code: string;
  svg?: string;
  fileName?: string;
  disabled?: boolean;
  className?: string;
}

export interface DiagramExportOption {
  format: DiagramExportFormat;
  title: string;
  description: string;
}

// -----------------------------------------
// Diagram Templates
// -----------------------------------------

export interface DiagramTemplatesProps {
  onSelect: (template: import("@/config/mermaid-templates").MermaidTemplate) => void;
  selectedTemplateId?: string;
  disabled?: boolean;
  className?: string;
}

// -----------------------------------------
// Feature Configuration
// -----------------------------------------

export const MERMAID_DEFAULT_OPTIONS: MermaidOptions = {
  theme: "dark",
  securityLevel: "strict",
  flowchart: {
    curve: "basis",
    nodeSpacing: 50,
    rankSpacing: 50,
  },
};

export const MERMAID_DEFAULT_CODE = `flowchart TD
    A([Start]) --> B[Process]
    B --> C([End])`;

export const MERMAID_DEBOUNCE_MS = 300;

export const MERMAID_DEFAULT_FILENAME = "mermaid-diagram";
