
/**
 * Workspace Workflow Integration Tests
 *
 * Covers:
 * - WorkspaceProvider (React Context + Zustand Vanilla Store)
 * - Global Workspace Store (Zustand + Persist Middleware)
 * - LocalStorage persistence
 * - Manual hydration
 * - Version migration
 * - Workspace snapshots and reset
 */

// @vitest-environment jsdom

import React, { type ReactNode } from "react";

import {
  act,
  renderHook,
} from "@testing-library/react";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

// Workspace Provider
import {
  WorkspaceProvider,
  useWorkspaceStore as useProviderWorkspaceStore,
  useWorkspaceStoreApi,
} from "@/store/workspace-provider";

// Global Workspace Store
import {
  DEFAULT_WORKSPACE_STATE,
  useWorkspaceStore as useGlobalWorkspaceStore,
  hydrateWorkspaceStore,
  hasWorkspaceHydrated,
  clearWorkspaceStorage,
  getWorkspaceSnapshot,
} from "@/store/workspace-store";

// ======================================================
// TEST HELPERS
// ======================================================

const STORAGE_KEY = "readmekit-workspace";

const createProviderWrapper = (
  initialState?: {
    workspaceId?: string;
    workspaceName?: string;
    activeTool?: string | null;
    markdown?: string;
    isDirty?: boolean;
    lastModified?: number | null;
  }
) => {
  return function Wrapper({
    children,
  }: {
    children: ReactNode;
  }) {
    return (
      <WorkspaceProvider initialState={initialState}>
        {children}
      </WorkspaceProvider>
    );
  };
};

const resetGlobalWorkspace = () => {
  useGlobalWorkspaceStore
    .getState()
    .resetWorkspace();

  useGlobalWorkspaceStore.persist.clearStorage();

  localStorage.clear();
};

// ======================================================
// WORKSPACE PROVIDER
// ======================================================

describe("WorkspaceProvider Workflow", () => {
  describe("Initial state", () => {
    it("should initialize with the default workspace state", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper(),
        }
      );

      expect(result.current.workspaceId).toBe(
        "default-workspace"
      );

      expect(result.current.workspaceName).toBe(
        "Untitled Workspace"
      );

      expect(result.current.activeTool).toBeNull();
      expect(result.current.markdown).toBe("");
      expect(result.current.isDirty).toBe(false);
      expect(result.current.lastModified).toBeNull();
    });

    it("should accept a custom initial workspace state", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper({
            workspaceId: "custom-workspace",
            workspaceName: "My README",
            markdown: "# Hello",
            activeTool: "readme-builder",
          }),
        }
      );

      expect(result.current.workspaceId).toBe(
        "custom-workspace"
      );

      expect(result.current.workspaceName).toBe(
        "My README"
      );

      expect(result.current.markdown).toBe("# Hello");

      expect(result.current.activeTool).toBe(
        "readme-builder"
      );
    });
  });

  describe("Workspace actions", () => {
    it("should update the workspace name", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper(),
        }
      );

      act(() => {
        result.current.setWorkspaceName("New README");
      });

      expect(result.current.workspaceName).toBe(
        "New README"
      );

      expect(result.current.isDirty).toBe(true);
      expect(result.current.lastModified).toBeGreaterThan(0);
    });

    it("should update the active tool", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper(),
        }
      );

      act(() => {
        result.current.setActiveTool("mermaid-editor");
      });

      expect(result.current.activeTool).toBe(
        "mermaid-editor"
      );

      // setActiveTool does not modify dirty state.
      expect(result.current.isDirty).toBe(false);
    });

    it("should allow clearing the active tool", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper({
            activeTool: "readme-builder",
          }),
        }
      );

      act(() => {
        result.current.setActiveTool(null);
      });

      expect(result.current.activeTool).toBeNull();
    });

    it("should update Markdown content", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper(),
        }
      );

      act(() => {
        result.current.setMarkdown("# My README");
      });

      expect(result.current.markdown).toBe(
        "# My README"
      );

      expect(result.current.isDirty).toBe(true);
      expect(result.current.lastModified).toBeGreaterThan(0);
    });

    it("should update the dirty state", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper(),
        }
      );

      act(() => {
        result.current.setDirty(true);
      });

      expect(result.current.isDirty).toBe(true);
    });

    it("should reset the workspace to default values", () => {
      const { result } = renderHook(
        () =>
          useProviderWorkspaceStore(
            (state) => state
          ),
        {
          wrapper: createProviderWrapper({
            workspaceName: "My Project",
            markdown: "# Content",
            activeTool: "readme-builder",
          }),
        }
      );

      act(() => {
        result.current.resetWorkspace();
      });

      expect(result.current.workspaceId).toBe(
        "default-workspace"
      );

      expect(result.current.workspaceName).toBe(
        "Untitled Workspace"
      );

      expect(result.current.activeTool).toBeNull();
      expect(result.current.markdown).toBe("");
      expect(result.current.isDirty).toBe(false);
      expect(result.current.lastModified).toBeNull();
    });
  });

  describe("Workspace Store API", () => {
    it("should expose the complete workspace store API", () => {
      const { result } = renderHook(
        () => useWorkspaceStoreApi(),
        {
          wrapper: createProviderWrapper(),
        }
      );

      const state = result.current.getState();

      expect(state.workspaceId).toBe(
        "default-workspace"
      );

      expect(typeof state.setWorkspaceName).toBe(
        "function"
      );

      expect(typeof state.setMarkdown).toBe(
        "function"
      );

      expect(typeof state.resetWorkspace).toBe(
        "function"
      );
    });

    it("should allow updating state through the store API", () => {
      const { result } = renderHook(
        () => useWorkspaceStoreApi(),
        {
          wrapper: createProviderWrapper(),
        }
      );

      act(() => {
        result.current
          .getState()
          .setWorkspaceName("API Updated Workspace");
      });

      expect(
        result.current.getState().workspaceName
      ).toBe("API Updated Workspace");
    });

    it("should throw when used outside WorkspaceProvider", () => {
      expect(() => {
        renderHook(() =>
          useProviderWorkspaceStore(
            (state) => state.workspaceName
          )
        );
      }).toThrow(
        "useWorkspaceStore must be used inside WorkspaceProvider."
      );
    });

    it("should throw when the store API is used outside WorkspaceProvider", () => {
      expect(() => {
        renderHook(() => useWorkspaceStoreApi());
      }).toThrow(
        "useWorkspaceStoreApi must be used inside WorkspaceProvider."
      );
    });
  });
});

// ======================================================
// GLOBAL WORKSPACE STORE
// ======================================================

describe("Global Workspace Store Workflow", () => {
  beforeEach(() => {
    resetGlobalWorkspace();
  });

  afterEach(() => {
    resetGlobalWorkspace();
  });

  describe("Initial state", () => {
    it("should initialize with the default workspace state", () => {
      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe(
        DEFAULT_WORKSPACE_STATE.workspaceId
      );

      expect(state.workspaceName).toBe(
        DEFAULT_WORKSPACE_STATE.workspaceName
      );

      expect(state.activeTool).toBeNull();
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();
    });

    it("should expose all workspace actions", () => {
      const state = useGlobalWorkspaceStore.getState();

      expect(typeof state.setWorkspaceId).toBe("function");
      expect(typeof state.setWorkspaceName).toBe("function");
      expect(typeof state.setActiveTool).toBe("function");
      expect(typeof state.setMarkdown).toBe("function");
      expect(typeof state.setDirty).toBe("function");
      expect(typeof state.updateWorkspace).toBe("function");
      expect(typeof state.resetWorkspace).toBe("function");
    });
  });

  describe("Workspace actions", () => {
    it("should update the workspace ID", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceId("workspace-123");
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe("workspace-123");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBeGreaterThan(0);
    });

    it("should update the workspace name", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceName("Portfolio README");
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceName).toBe(
        "Portfolio README"
      );

      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBeGreaterThan(0);
    });

    it("should update the active tool", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setActiveTool("table-generator");
      });

      expect(
        useGlobalWorkspaceStore.getState().activeTool
      ).toBe("table-generator");
    });

    it("should allow clearing the active tool", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setActiveTool("readme-builder");

        useGlobalWorkspaceStore
          .getState()
          .setActiveTool(null);
      });

      expect(
        useGlobalWorkspaceStore.getState().activeTool
      ).toBeNull();
    });

    it("should update Markdown content", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setMarkdown("# ReadmeKit");
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.markdown).toBe("# ReadmeKit");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBeGreaterThan(0);
    });

    it("should update the dirty state", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setDirty(true);
      });

      expect(
        useGlobalWorkspaceStore.getState().isDirty
      ).toBe(true);
    });

    it("should allow marking the workspace as clean", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setDirty(false);
      });

      expect(
        useGlobalWorkspaceStore.getState().isDirty
      ).toBe(false);
    });

    it("should update multiple workspace properties", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            workspaceId: "project-1",
            workspaceName: "My Project",
            activeTool: "mermaid-editor",
            markdown: "# Project",
          });
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe("project-1");
      expect(state.workspaceName).toBe("My Project");
      expect(state.activeTool).toBe("mermaid-editor");
      expect(state.markdown).toBe("# Project");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBeGreaterThan(0);
    });

    it("should preserve the workspace ID when updateWorkspace omits it", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceId("existing-workspace");

        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            workspaceName: "Updated Name",
          });
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe(
        "existing-workspace"
      );

      expect(state.workspaceName).toBe("Updated Name");
    });

    it("should mark the workspace dirty when updateWorkspace is called", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setDirty(false);

        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            activeTool: "readme-formatter",
          });
      });

      expect(
        useGlobalWorkspaceStore.getState().isDirty
      ).toBe(true);
    });

    it("should reset the workspace to default values", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            workspaceId: "custom-id",
            workspaceName: "Custom Workspace",
            markdown: "# Custom",
            activeTool: "readme-builder",
          });

        useGlobalWorkspaceStore
          .getState()
          .resetWorkspace();
      });

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe(
        "default-workspace"
      );

      expect(state.workspaceName).toBe(
        "Untitled Workspace"
      );

      expect(state.activeTool).toBeNull();
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();
    });
  });

  describe("LocalStorage persistence", () => {
    it("should persist workspace changes to localStorage", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceName("Persistent Workspace");
      });

      const storedValue = localStorage.getItem(STORAGE_KEY);

      expect(storedValue).not.toBeNull();

      const parsed = JSON.parse(storedValue!);

      expect(parsed.state.workspaceName).toBe(
        "Persistent Workspace"
      );

      expect(parsed.version).toBe(1);
    });

    it("should persist Markdown changes", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setMarkdown("# Persistent README");
      });

      const parsed = JSON.parse(
        localStorage.getItem(STORAGE_KEY)!
      );

      expect(parsed.state.markdown).toBe(
        "# Persistent README"
      );
    });

    it("should persist workspace ID changes", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceId("persistent-id");
      });

      const parsed = JSON.parse(
        localStorage.getItem(STORAGE_KEY)!
      );

      expect(parsed.state.workspaceId).toBe(
        "persistent-id"
      );
    });

    it("should persist only workspace state and not action functions", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .setWorkspaceName("Persisted");
      });

      const parsed = JSON.parse(
        localStorage.getItem(STORAGE_KEY)!
      );

      expect(parsed.state.workspaceName).toBe("Persisted");
      expect(parsed.state.setWorkspaceName).toBeUndefined();
      expect(parsed.state.resetWorkspace).toBeUndefined();
    });
  });

  describe("Manual hydration", () => {
    it("should expose the hydration status", () => {
      expect(typeof hasWorkspaceHydrated()).toBe("boolean");
    });

    it("should hydrate workspace state from localStorage", async () => {
      const persistedState = {
        state: {
          workspaceId: "restored-workspace",
          workspaceName: "Restored README",
          activeTool: "readme-builder",
          markdown: "# Restored Content",
          isDirty: true,
          lastModified: 123456789,
        },
        version: 1,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(persistedState)
      );

      await hydrateWorkspaceStore();

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe(
        "restored-workspace"
      );

      expect(state.workspaceName).toBe(
        "Restored README"
      );

      expect(state.activeTool).toBe("readme-builder");
      expect(state.markdown).toBe("# Restored Content");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBe(123456789);
    });

    it("should support manual hydration through the persist API", async () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          state: {
            workspaceName: "Manual Hydration",
          },
          version: 1,
        })
      );

      await useGlobalWorkspaceStore.persist.rehydrate();

      expect(
        useGlobalWorkspaceStore.getState().workspaceName
      ).toBe("Manual Hydration");
    });
  });

  describe("Version migration", () => {
    it("should migrate version 0 workspace data", async () => {
      const legacyState = {
        state: {
          workspaceId: "legacy-workspace",
          workspaceName: "Legacy Workspace",
          markdown: "# Legacy README",
        },
        version: 0,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(legacyState)
      );

      await hydrateWorkspaceStore();

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe("legacy-workspace");
      expect(state.workspaceName).toBe("Legacy Workspace");
      expect(state.markdown).toBe("# Legacy README");

      // Fields absent from the old state use current defaults.
      expect(state.activeTool).toBeNull();
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();
    });
  });

  describe("Workspace utilities", () => {
    it("should return the current workspace snapshot", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            workspaceId: "snapshot-id",
            workspaceName: "Snapshot Workspace",
            activeTool: "table-generator",
            markdown: "# Snapshot",
          });
      });

      const snapshot = getWorkspaceSnapshot();

      expect(snapshot).toEqual({
        workspaceId: "snapshot-id",
        workspaceName: "Snapshot Workspace",
        activeTool: "table-generator",
        markdown: "# Snapshot",
        isDirty: true,
        lastModified: expect.any(Number),
      });
    });

    it("should return a snapshot without action functions", () => {
      const snapshot = getWorkspaceSnapshot();

      expect(snapshot).not.toHaveProperty("setWorkspaceName");
      expect(snapshot).not.toHaveProperty("resetWorkspace");
    });

    it("should clear persisted storage and reset the workspace", () => {
      act(() => {
        useGlobalWorkspaceStore
          .getState()
          .updateWorkspace({
            workspaceName: "Workspace to Clear",
            markdown: "# Delete Me",
          });
      });

      expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

      clearWorkspaceStorage();

      const state = useGlobalWorkspaceStore.getState();

      expect(state.workspaceId).toBe("default-workspace");
      expect(state.workspaceName).toBe("Untitled Workspace");
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();

      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });
});