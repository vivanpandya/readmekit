
import mermaid from "mermaid";

import {
  createMermaidConfig,
  type MermaidConfig,
} from "./mermaid-config";

export type MermaidRenderStatus =
  | "success"
  | "error";

export interface MermaidRenderOptions {
  id?: string;
  config?: Partial<MermaidConfig>;
  suppressErrors?: boolean;
  validateSyntax?: boolean;
}

export interface MermaidRenderResult {
  status: MermaidRenderStatus;
  svg: string | null;
  error: string | null;
  diagramId: string;
  renderTime: number;
}

export interface MermaidValidationResult {
  valid: boolean;
  error: string | null;
}

export interface MermaidRendererOptions {
  config?: Partial<MermaidConfig>;
  initialize?: boolean;
}

let isInitialized = false;

let currentConfig: MermaidConfig | null = null;

let renderCounter = 0;

/**
 * Generate a unique Mermaid diagram ID.
 */
function generateDiagramId(prefix = "readmekit-diagram"): string {
  renderCounter += 1;

  return `${prefix}-${Date.now()}-${renderCounter}`;
}

/**
 * Initialize Mermaid with the supplied configuration.
 */
export function initializeMermaid(
  config: Partial<MermaidConfig> = {}
): void {
  const resolvedConfig = createMermaidConfig(config);

  mermaid.initialize(resolvedConfig);

  currentConfig = resolvedConfig;
  isInitialized = true;
}

/**
 * Get the currently active Mermaid configuration.
 */
export function getMermaidConfig(): MermaidConfig {
  if (!currentConfig) {
    return createMermaidConfig();
  }

  return createMermaidConfig(currentConfig);
}

/**
 * Check whether Mermaid has been initialized.
 */
export function isMermaidInitialized(): boolean {
  return isInitialized;
}

/**
 * Validate Mermaid diagram syntax.
 */
export async function validateMermaidSyntax(
  code: string
): Promise<MermaidValidationResult> {
  if (!code.trim()) {
    return {
      valid: false,
      error: "Diagram code cannot be empty.",
    };
  }

  try {
    const result = await mermaid.parse(code, {
      suppressErrors: true,
    });

    if (!result) {
      return {
        valid: false,
        error: "Invalid Mermaid diagram syntax.",
      };
    }

    return {
      valid: true,
      error: null,
    };
  } catch (error) {
    return {
      valid: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to validate Mermaid syntax.",
    };
  }
}

/**
 * Render Mermaid diagram source into SVG.
 */
export async function renderMermaid(
  code: string,
  options: MermaidRenderOptions = {}
): Promise<MermaidRenderResult> {
  const startTime = performance.now();

  const diagramId =
    options.id?.trim() || generateDiagramId();

  const finish = (
    status: MermaidRenderStatus,
    svg: string | null,
    error: string | null
  ): MermaidRenderResult => ({
    status,
    svg,
    error,
    diagramId,
    renderTime: Number(
      (performance.now() - startTime).toFixed(2)
    ),
  });

  if (typeof code !== "string" || !code.trim()) {
    return finish(
      "error",
      null,
      "Diagram code cannot be empty."
    );
  }

  try {
    if (options.config) {
      initializeMermaid(options.config);
    } else if (!isInitialized) {
      initializeMermaid();
    }

    if (options.validateSyntax !== false) {
      const validation = await validateMermaidSyntax(code);

      if (!validation.valid) {
        return finish(
          "error",
          null,
          validation.error
        );
      }
    }

    const result = await mermaid.render(
      diagramId,
      code
    );

    return finish(
      "success",
      result.svg,
      null
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to render Mermaid diagram.";

    return finish(
      "error",
      null,
      options.suppressErrors === false
        ? message
        : "Unable to render diagram. Please check your Mermaid syntax."
    );
  }
}

/**
 * Render Mermaid source and return only its SVG.
 */
export async function renderMermaidToSVG(
  code: string,
  options: MermaidRenderOptions = {}
): Promise<string> {
  const result = await renderMermaid(code, options);

  if (result.status === "error" || !result.svg) {
    throw new Error(
      result.error ?? "Mermaid rendering failed."
    );
  }

  return result.svg;
}

/**
 * Reset Mermaid renderer initialization state.
 */
export function resetMermaidRenderer(): void {
  isInitialized = false;
  currentConfig = null;
  renderCounter = 0;
}

export default renderMermaid;
