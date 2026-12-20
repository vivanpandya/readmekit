
import type {
  WorkspaceState,
} from "@/store/workspace-store";

/**
 * Default workspace fixture.
 */
export const MOCK_DEFAULT_WORKSPACE: WorkspaceState = {
  workspaceId: "default-workspace",
  workspaceName: "Untitled Workspace",
  activeTool: null,
  markdown: "",
  isDirty: false,
  lastModified: null,
};

/**
 * Workspace with README content.
 */
export const MOCK_README_WORKSPACE: WorkspaceState = {
  workspaceId: "readme-workspace-001",
  workspaceName: "My README Project",
  activeTool: "readme-builder",
  markdown: `# My Project

A sample README workspace.

## Features

- Markdown editing
- README generation
- File export
`,
  isDirty: true,
  lastModified: 1735689600000,
};

/**
 * Workspace with Markdown Formatter active.
 */
export const MOCK_FORMATTER_WORKSPACE: WorkspaceState = {
  workspaceId: "formatter-workspace-001",
  workspaceName: "Markdown Formatter Workspace",
  activeTool: "readme-formatter",
  markdown: "# Formatted README\n\nSample content.",
  isDirty: true,
  lastModified: 1735689600000,
};

/**
 * Workspace with Mermaid Editor active.
 */
export const MOCK_MERMAID_WORKSPACE: WorkspaceState = {
  workspaceId: "mermaid-workspace-001",
  workspaceName: "Mermaid Diagram Workspace",
  activeTool: "mermaid-editor",
  markdown: `# Architecture

\`\`\`mermaid
flowchart TD
    A[Start] --> B[Process]
    B --> C[End]
\`\`\`
`,
  isDirty: false,
  lastModified: 1735689600000,
};

/**
 * Clean workspace fixture.
 */
export const MOCK_CLEAN_WORKSPACE: WorkspaceState = {
  ...MOCK_README_WORKSPACE,
  workspaceId: "clean-workspace-001",
  isDirty: false,
};

/**
 * Workspace with no active tool.
 */
export const MOCK_INACTIVE_WORKSPACE: WorkspaceState = {
  ...MOCK_DEFAULT_WORKSPACE,
  workspaceId: "inactive-workspace-001",
  workspaceName: "Inactive Workspace",
};

/**
 * Workspace without saved modification timestamp.
 */
export const MOCK_UNMODIFIED_WORKSPACE: WorkspaceState = {
  ...MOCK_DEFAULT_WORKSPACE,
  workspaceId: "unmodified-workspace-001",
  workspaceName: "New Workspace",
};

/**
 * Custom workspace fixture factory.
 */
export function createMockWorkspace(
  overrides: Partial<WorkspaceState> = {}
): WorkspaceState {
  return {
    ...MOCK_DEFAULT_WORKSPACE,
    ...overrides,
  };
}

/**
 * Create multiple independent workspace fixtures.
 */
export function createMockWorkspaces(
  count = 3
): WorkspaceState[] {
  return Array.from({ length: count }, (_, index) => ({
    ...MOCK_DEFAULT_WORKSPACE,
    workspaceId: `workspace-${index + 1}`,
    workspaceName: `Workspace ${index + 1}`,
    markdown: `# Workspace ${index + 1}`,
    isDirty: index % 2 === 0,
    lastModified: 1735689600000 + index * 1000,
  }));
}

/**
 * Persisted Zustand workspace data.
 */
export const MOCK_PERSISTED_WORKSPACE = {
  state: {
    ...MOCK_README_WORKSPACE,
  },
  version: 1,
};

/**
 * Legacy version 0 workspace data.
 */
export const MOCK_LEGACY_WORKSPACE = {
  state: {
    workspaceId: "legacy-workspace",
    workspaceName: "Legacy Workspace",
    markdown: "# Legacy README",
  },
  version: 0,
};

/**
 * Partial persisted workspace data.
 */
export const MOCK_PARTIAL_PERSISTED_WORKSPACE = {
  state: {
    workspaceId: "partial-workspace",
    workspaceName: "Partially Saved Workspace",
  },
  version: 1,
};

/**
 * Invalid persisted workspace JSON.
 */
export const MOCK_INVALID_WORKSPACE_JSON =
  "{ invalid workspace json";

/**
 * Workspace localStorage key.
 */
export const MOCK_WORKSPACE_STORAGE_KEY =
  "readmekit-workspace";

/**
 * Workspace action payloads.
 */
export const MOCK_WORKSPACE_UPDATES = {
  rename: {
    workspaceName: "Updated Workspace",
  },

  changeTool: {
    activeTool: "table-generator",
  },

  updateMarkdown: {
    markdown: "# Updated README\n\nNew content.",
  },

  completeUpdate: {
    workspaceId: "updated-workspace-001",
    workspaceName: "Updated ReadmeKit Workspace",
    activeTool: "readme-builder",
    markdown: "# Updated ReadmeKit",
  },
};
