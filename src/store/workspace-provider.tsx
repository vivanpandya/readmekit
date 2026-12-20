
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import {
  createStore,
  type StoreApi,
} from "zustand/vanilla";

export interface WorkspaceState {
  workspaceId: string;
  workspaceName: string;
  activeTool: string | null;
  markdown: string;
  isDirty: boolean;
  lastModified: number | null;
}

export interface WorkspaceActions {
  setWorkspaceName: (name: string) => void;
  setActiveTool: (tool: string | null) => void;
  setMarkdown: (markdown: string) => void;
  setDirty: (dirty: boolean) => void;
  resetWorkspace: () => void;
}

export type WorkspaceStore = WorkspaceState &
  WorkspaceActions;

export interface WorkspaceProviderProps {
  children: ReactNode;
  initialState?: Partial<WorkspaceState>;
}

const DEFAULT_WORKSPACE_STATE: WorkspaceState = {
  workspaceId: "default-workspace",
  workspaceName: "Untitled Workspace",
  activeTool: null,
  markdown: "",
  isDirty: false,
  lastModified: null,
};

/**
 * Create a new workspace store.
 */
function createWorkspaceStore(
  initialState: Partial<WorkspaceState> = {}
): StoreApi<WorkspaceStore> {
  return createStore<WorkspaceStore>()((set) => ({
    ...DEFAULT_WORKSPACE_STATE,
    ...initialState,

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
      set({
        isDirty: dirty,
      }),

    resetWorkspace: () =>
      set({
        ...DEFAULT_WORKSPACE_STATE,
      }),
  }));
}

type WorkspaceContextValue = StoreApi<WorkspaceStore> | null;

const WorkspaceContext =
  createContext<WorkspaceContextValue>(null);

/**
 * Provide a workspace store to the component tree.
 */
export function WorkspaceProvider({
  children,
  initialState,
}: WorkspaceProviderProps) {
  const [store] = useState(() =>
    createWorkspaceStore(initialState)
  );

  return (
    <WorkspaceContext.Provider value={store}>
      {children}
    </WorkspaceContext.Provider>
  );
}

/**
 * Access the workspace Zustand store.
 */
export function useWorkspaceStore<T>(
  selector: (state: WorkspaceStore) => T
): T {
  const store = useContext(WorkspaceContext);

  if (!store) {
    throw new Error(
      "useWorkspaceStore must be used inside WorkspaceProvider."
    );
  }

  return useStore(store, selector);
}

/**
 * Access the complete workspace store API.
 */
export function useWorkspaceStoreApi(): StoreApi<WorkspaceStore> {
  const store = useContext(WorkspaceContext);

  if (!store) {
    throw new Error(
      "useWorkspaceStoreApi must be used inside WorkspaceProvider."
    );
  }

  return store;
}

export default WorkspaceProvider;
