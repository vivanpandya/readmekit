
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import {
  useWorkspaceStore,
  DEFAULT_WORKSPACE_STATE,
  hydrateWorkspaceStore,
  hasWorkspaceHydrated,
  clearWorkspaceStorage,
  getWorkspaceSnapshot,
} from "@/store/workspace-store";

describe("Workspace Store", () => {
  beforeEach(() => {
    localStorage.clear();
    useWorkspaceStore.setState(DEFAULT_WORKSPACE_STATE);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("Initial State", () => {
    it("should initialize with the default workspace state", () => {
      const state = useWorkspaceStore.getState();

      expect(state.workspaceId).toBe("default-workspace");
      expect(state.workspaceName).toBe("Untitled Workspace");
      expect(state.activeTool).toBeNull();
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();
    });

    it("should expose the default workspace state constant", () => {
      expect(DEFAULT_WORKSPACE_STATE).toEqual({
        workspaceId: "default-workspace",
        workspaceName: "Untitled Workspace",
        activeTool: null,
        markdown: "",
        isDirty: false,
        lastModified: null,
      });
    });
  });

  describe("Workspace Actions", () => {
    it("should update the workspace ID", () => {
      vi.spyOn(Date, "now").mockReturnValue(1000);

      useWorkspaceStore.getState().setWorkspaceId("workspace-123");

      const state = useWorkspaceStore.getState();

      expect(state.workspaceId).toBe("workspace-123");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBe(1000);
    });

    it("should update the workspace name", () => {
      vi.spyOn(Date, "now").mockReturnValue(2000);

      useWorkspaceStore.getState().setWorkspaceName("My Project");

      const state = useWorkspaceStore.getState();

      expect(state.workspaceName).toBe("My Project");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBe(2000);
    });

    it("should update the active tool", () => {
      useWorkspaceStore.getState().setActiveTool("markdown-editor");

      expect(useWorkspaceStore.getState().activeTool).toBe(
        "markdown-editor"
      );
    });

    it("should allow clearing the active tool", () => {
      useWorkspaceStore.getState().setActiveTool("markdown-editor");
      useWorkspaceStore.getState().setActiveTool(null);

      expect(useWorkspaceStore.getState().activeTool).toBeNull();
    });

    it("should update markdown content", () => {
      vi.spyOn(Date, "now").mockReturnValue(3000);

      useWorkspaceStore.getState().setMarkdown("# Hello World");

      const state = useWorkspaceStore.getState();

      expect(state.markdown).toBe("# Hello World");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBe(3000);
    });

    it("should update the dirty state", () => {
      useWorkspaceStore.getState().setDirty(true);

      expect(useWorkspaceStore.getState().isDirty).toBe(true);

      useWorkspaceStore.getState().setDirty(false);

      expect(useWorkspaceStore.getState().isDirty).toBe(false);
    });

    it("should update multiple workspace properties", () => {
      vi.spyOn(Date, "now").mockReturnValue(4000);

      useWorkspaceStore.getState().updateWorkspace({
        workspaceName: "Updated Project",
        markdown: "# Updated",
        activeTool: "readme-builder",
      });

      const state = useWorkspaceStore.getState();

      expect(state.workspaceName).toBe("Updated Project");
      expect(state.markdown).toBe("# Updated");
      expect(state.activeTool).toBe("readme-builder");
      expect(state.isDirty).toBe(true);
      expect(state.lastModified).toBe(4000);
    });

    it("should preserve the existing workspace ID when updating other properties", () => {
      useWorkspaceStore.getState().setWorkspaceId("custom-id");

      useWorkspaceStore.getState().updateWorkspace({
        workspaceName: "New Name",
      });

      expect(useWorkspaceStore.getState().workspaceId).toBe("custom-id");
    });

    it("should allow updating the workspace ID through updateWorkspace", () => {
      useWorkspaceStore.getState().updateWorkspace({
        workspaceId: "updated-id",
      });

      expect(useWorkspaceStore.getState().workspaceId).toBe("updated-id");
    });

    it("should reset the workspace to its default state", () => {
      useWorkspaceStore.getState().updateWorkspace({
        workspaceId: "custom-id",
        workspaceName: "Custom Project",
        markdown: "# Custom",
        activeTool: "editor",
      });

      useWorkspaceStore.getState().resetWorkspace();

      const state = useWorkspaceStore.getState();

      expect(state.workspaceId).toBe(DEFAULT_WORKSPACE_STATE.workspaceId);
      expect(state.workspaceName).toBe(DEFAULT_WORKSPACE_STATE.workspaceName);
      expect(state.activeTool).toBeNull();
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(state.lastModified).toBeNull();
    });
  });

  describe("Workspace Snapshot", () => {
    it("should return the current workspace snapshot", () => {
      useWorkspaceStore.getState().updateWorkspace({
        workspaceId: "snapshot-id",
        workspaceName: "Snapshot Project",
        markdown: "# Snapshot",
        activeTool: "editor",
      });

      const snapshot = getWorkspaceSnapshot();

      expect(snapshot).toEqual({
        workspaceId: "snapshot-id",
        workspaceName: "Snapshot Project",
        activeTool: "editor",
        markdown: "# Snapshot",
        isDirty: true,
        lastModified: expect.any(Number),
      });
    });

    it("should not include action methods in the snapshot", () => {
      const snapshot = getWorkspaceSnapshot();

      expect(snapshot).not.toHaveProperty("setWorkspaceName");
      expect(snapshot).not.toHaveProperty("setMarkdown");
      expect(snapshot).not.toHaveProperty("resetWorkspace");
    });
  });

  describe("Store Subscription", () => {
    it("should notify subscribers when workspace state changes", () => {
      const listener = vi.fn();

      const unsubscribe = useWorkspaceStore.subscribe(listener);

      useWorkspaceStore.getState().setWorkspaceName("Subscribed Project");

      expect(listener).toHaveBeenCalled();

      unsubscribe();
    });

    it("should stop notifying after unsubscribing", () => {
      const listener = vi.fn();

      const unsubscribe = useWorkspaceStore.subscribe(listener);

      unsubscribe();

      useWorkspaceStore.getState().setWorkspaceName("Updated Project");

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe("Persistence", () => {
    it("should use the expected localStorage key", () => {
      expect(useWorkspaceStore.persist.getOptions().name).toBe(
        "readmekit-workspace"
      );
    });

    it("should persist workspace changes to localStorage", () => {
      useWorkspaceStore.getState().setWorkspaceName("Persisted Project");

      const storedValue = localStorage.getItem("readmekit-workspace");

      expect(storedValue).not.toBeNull();

      const parsed = JSON.parse(storedValue!);

      expect(parsed.state.workspaceName).toBe("Persisted Project");
      expect(parsed.version).toBe(1);
    });

    it("should report hydration status", async () => {
      await hydrateWorkspaceStore();

      expect(hasWorkspaceHydrated()).toBe(true);
    });

    it("should clear persisted workspace data and reset the store", () => {
      useWorkspaceStore.getState().updateWorkspace({
        workspaceName: "Temporary Project",
        markdown: "# Temporary",
      });

      clearWorkspaceStorage();

      const state = useWorkspaceStore.getState();

      expect(state.workspaceName).toBe("Untitled Workspace");
      expect(state.markdown).toBe("");
      expect(state.isDirty).toBe(false);
      expect(localStorage.getItem("readmekit-workspace")).toBeNull();
    });
  });
});
