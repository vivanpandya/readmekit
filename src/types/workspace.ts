
/**
 * Workspace status.
 */
export type WorkspaceStatus =
  | "active"
  | "archived"
  | "deleted";

/**
 * Workspace visibility.
 */
export type WorkspaceVisibility =
  | "private"
  | "public";

/**
 * Workspace project information.
 */
export interface WorkspaceProject {
  id: string;
  name: string;
  description?: string;
  version?: string;
  repositoryUrl?: string;
  homepageUrl?: string;
  license?: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Workspace settings.
 */
export interface WorkspaceSettings {
  autoSave: boolean;
  autoSaveInterval: number;
  defaultFileName: string;
  defaultFormat: "md" | "txt";
  showPreview: boolean;
  wordWrap: boolean;
  fontSize: number;
  tabSize: number;
}

/**
 * Workspace metadata.
 */
export interface WorkspaceMetadata {
  id: string;
  name: string;
  description?: string;
  status: WorkspaceStatus;
  visibility: WorkspaceVisibility;
  createdAt: number;
  updatedAt: number;
  lastOpenedAt?: number;
}

/**
 * Main workspace state.
 */
export interface WorkspaceState {
  workspaceId: string;
  workspaceName: string;
  activeTool: string | null;
  markdown: string;
  isDirty: boolean;
  lastModified: number | null;
}

/**
 * Workspace creation input.
 */
export interface CreateWorkspaceInput {
  name: string;
  description?: string;
  initialMarkdown?: string;
  activeTool?: string | null;
}

/**
 * Workspace update input.
 */
export interface UpdateWorkspaceInput {
  workspaceName?: string;
  description?: string;
  markdown?: string;
  activeTool?: string | null;
  status?: WorkspaceStatus;
  visibility?: WorkspaceVisibility;
}

/**
 * Workspace action definitions.
 */
export interface WorkspaceActions {
  setWorkspaceId: (id: string) => void;
  setWorkspaceName: (name: string) => void;
  setActiveTool: (tool: string | null) => void;
  setMarkdown: (markdown: string) => void;
  setDirty: (dirty: boolean) => void;
  updateWorkspace: (updates: Partial<WorkspaceState>) => void;
  resetWorkspace: () => void;
}

/**
 * Combined workspace store.
 */
export type WorkspaceStore = WorkspaceState & WorkspaceActions;

/**
 * Workspace list filter options.
 */
export interface WorkspaceFilter {
  status?: WorkspaceStatus;
  visibility?: WorkspaceVisibility;
  search?: string;
  createdAfter?: number;
  createdBefore?: number;
}

/**
 * Workspace sorting options.
 */
export interface WorkspaceSortOptions {
  sortBy?: "name" | "createdAt" | "updatedAt" | "lastOpenedAt";
  sortOrder?: "asc" | "desc";
}

/**
 * Workspace query options.
 */
export interface WorkspaceQueryOptions {
  filter?: WorkspaceFilter;
  sort?: WorkspaceSortOptions;
  limit?: number;
  offset?: number;
}

/**
 * Workspace storage information.
 */
export interface WorkspaceStorageInfo {
  workspaceId: string;
  totalSize: number;
  fileCount: number;
  lastUpdated: number;
}

/**
 * Workspace export format.
 */
export type WorkspaceExportFormat = "json" | "zip" | "md";

/**
 * Workspace export options.
 */
export interface WorkspaceExportOptions {
  format: WorkspaceExportFormat;
  includeAssets: boolean;
  includeSettings: boolean;
  fileName?: string;
}

/**
 * Workspace import options.
 */
export interface WorkspaceImportOptions {
  overwriteExisting: boolean;
  restoreSettings: boolean;
  restoreAssets: boolean;
}

/**
 * Workspace operation result.
 */
export interface WorkspaceOperationResult {
  success: boolean;
  workspaceId?: string;
  error?: string;
}

/**
 * Workspace context value.
 */
export interface WorkspaceContextValue {
  isInitialized: boolean;
  isDirty: boolean;
  activeWorkspaceId: string | null;
}

/**
 * Default workspace state.
 */
export const DEFAULT_WORKSPACE_STATE: WorkspaceState = {
  workspaceId: "default-workspace",
  workspaceName: "Untitled Workspace",
  activeTool: null,
  markdown: "",
  isDirty: false,
  lastModified: null,
};

/**
 * Default workspace settings.
 */
export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  autoSave: true,
  autoSaveInterval: 1000,
  defaultFileName: "README.md",
  defaultFormat: "md",
  showPreview: true,
  wordWrap: true,
  fontSize: 14,
  tabSize: 2,
};

/**
 * Default workspace metadata.
 */
export const DEFAULT_WORKSPACE_METADATA: WorkspaceMetadata = {
  id: "default-workspace",
  name: "Untitled Workspace",
  status: "active",
  visibility: "private",
  createdAt: 0,
  updatedAt: 0,
};

/**
 * Default workspace query options.
 */
export const DEFAULT_WORKSPACE_QUERY_OPTIONS: WorkspaceQueryOptions = {
  sort: {
    sortBy: "updatedAt",
    sortOrder: "desc",
  },
  limit: 20,
  offset: 0,
};

/**
 * Validate a workspace name.
 */
export function isValidWorkspaceName(name: string): boolean {
  const normalized = name.trim();

  return normalized.length >= 1 && normalized.length <= 100;
}

/**
 * Generate a workspace identifier.
 */
export function generateWorkspaceId(): string {
  const id =
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return `workspace-${id}`;
}

/**
 * Get the display name of a workspace.
 */
export function getWorkspaceDisplayName(
  workspace: Pick<WorkspaceMetadata, "name">
): string {
  return workspace.name.trim() || "Untitled Workspace";
}

/**
 * Check whether a workspace is editable.
 */
export function isWorkspaceEditable(
  workspace: WorkspaceMetadata
): boolean {
  return workspace.status === "active";
}
