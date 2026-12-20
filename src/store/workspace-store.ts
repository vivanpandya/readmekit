
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

export interface WorkspaceState {
  workspaceId: string;
  workspaceName: string;
  activeTool: string | null;
  markdown: string;
  isDirty: boolean;
  lastModified: number | null;
}

export interface WorkspaceActions {
  setWorkspaceId: (id: string) => void;
  setWorkspaceName: (name: string) => void;
  setActiveTool: (tool: string | null) => void;
  setMarkdown: (markdown: string) => void;
  setDirty: (dirty: boolean) => void;
  updateWorkspace: (updates: Partial<WorkspaceState>) => void;
  resetWorkspace: () => void;
}

export type WorkspaceStore = WorkspaceState & WorkspaceActions;

export const DEFAULT_WORKSPACE_STATE: WorkspaceState = {
  workspaceId: "default-workspace",
  workspaceName: "Untitled Workspace",
  activeTool: null,
  markdown: "",
  isDirty: false,
  lastModified: null,
};

const STORAGE_KEY = "readmekit-workspace";

const storage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(name);
  },

  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(name, value);
  },

  removeItem: (name) => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(name);
  },
};

/**
 * Create and configure the workspace store.
 */
export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set) => ({
      ...DEFAULT_WORKSPACE_STATE,

      setWorkspaceId: (id) =>
        set({
          workspaceId: id,
          isDirty: true,
          lastModified: Date.now(),
        }),

      setWorkspaceName: (name) =>
        set({
          workspaceName: name,
          isDirty: true,
          lastModified: Date.now(),
        }),

      setActiveTool: (tool) =>
        set({
          activeTool: tool,
        }),

      setMarkdown: (markdown) =>
        set({
          markdown,
          isDirty: true,
          lastModified: Date.now(),
        }),

      setDirty: (dirty) =>
        set({ isDirty: dirty }),

      updateWorkspace: (updates) =>
        set((state) => ({
          ...updates,
          isDirty: true,
          lastModified: Date.now(),
          workspaceId: updates.workspaceId ?? state.workspaceId,
        })),

      resetWorkspace: () =>
        set({
          ...DEFAULT_WORKSPACE_STATE,
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => storage),

      // Hydration is controlled separately when integrating
      // with the application's HydrationProvider.
      skipHydration: true,

      version: 1,

      partialize: (state) => ({
        workspaceId: state.workspaceId,
        workspaceName: state.workspaceName,
        activeTool: state.activeTool,
        markdown: state.markdown,
        isDirty: state.isDirty,
        lastModified: state.lastModified,
      }),

      migrate: (persistedState, version) => {
        if (version === 0) {
          return {
            ...DEFAULT_WORKSPACE_STATE,
            ...(persistedState as Partial<WorkspaceState>),
          };
        }

        return persistedState as WorkspaceState;
      },
    }
  )
);

/**
 * Manually hydrate the persisted workspace state.
 */
export async function hydrateWorkspaceStore(): Promise<void> {
  await useWorkspaceStore.persist.rehydrate();
}

/**
 * Check whether workspace persistence has hydrated.
 */
export function hasWorkspaceHydrated(): boolean {
  return useWorkspaceStore.persist.hasHydrated();
}

/**
 * Clear persisted workspace data and reset the store.
 */
export function clearWorkspaceStorage(): void {
  useWorkspaceStore.getState().resetWorkspace();
  useWorkspaceStore.persist.clearStorage();
}

/**
 * Get the current workspace snapshot.
 */
export function getWorkspaceSnapshot(): WorkspaceState {
  const {
    workspaceId,
    workspaceName,
    activeTool,
    markdown,
    isDirty,
    lastModified,
  } = useWorkspaceStore.getState();

  return {
    workspaceId,
    workspaceName,
    activeTool,
    markdown,
    isDirty,
    lastModified,
  };
}

export default useWorkspaceStore;
