
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import mermaid, { type RenderResult } from "mermaid";
import { useMermaid } from "@/features/mermaid-editor/hooks/use-mermaid";

vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(),
  },
}));

const mockSvg = '<svg xmlns="http://www.w3.org/2000/svg"><g>Diagram</g></svg>';

const createRenderResult = (svg = mockSvg): RenderResult => ({
  svg,
  bindFunctions: undefined,
  diagramType: "flowchart-v2",
});

describe("useMermaid", () => {
  const mockInitialize = vi.mocked(mermaid.initialize);
  const mockRender = vi.mocked(mermaid.render);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();

    mockRender.mockResolvedValue(createRenderResult());
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe("Initial state", () => {
    it("should return the initial state", () => {
      const { result } = renderHook(() => useMermaid(""));

      expect(result.current.svg).toBe("");
      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
      expect(typeof result.current.renderDiagram).toBe("function");
      expect(typeof result.current.resetDiagram).toBe("function");
    });

    it("should initialize Mermaid with default configuration", () => {
      renderHook(() => useMermaid(""));

      expect(mockInitialize).toHaveBeenCalledWith(
        expect.objectContaining({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "strict",
          suppressErrorRendering: true,
          flowchart: {
            curve: "basis",
            nodeSpacing: 50,
            rankSpacing: 50,
          },
        }),
      );
    });
  });

  describe("Automatic rendering", () => {
    it("should automatically render after 300ms", async () => {
      renderHook(() => useMermaid("graph TD; A-->B"));

      expect(mockRender).not.toHaveBeenCalled();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });

      expect(mockRender).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledWith(
        expect.stringMatching(/^mermaid-/),
        "graph TD; A-->B",
      );
    });

    it("should not render before 300ms", async () => {
      renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(299);
      });

      expect(mockRender).not.toHaveBeenCalled();
    });

    it("should update state after automatic rendering succeeds", async () => {
      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });

      await waitFor(() => {
        expect(result.current.status).toBe("success");
      });

      expect(result.current.svg).toBe(mockSvg);
      expect(result.current.error).toBeNull();
    });
  });

  describe("Manual rendering", () => {
    it("should render diagram when renderDiagram is called", async () => {
      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockRender).toHaveBeenCalledTimes(1);
      expect(result.current.status).toBe("success");
      expect(result.current.svg).toBe(mockSvg);
    });

    it("should set status to rendering while rendering", async () => {
      mockRender.mockImplementation(
        () => new Promise<RenderResult>(() => {}),
      );

      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      act(() => {
        void result.current.renderDiagram();
      });

      expect(result.current.status).toBe("rendering");
      expect(result.current.error).toBeNull();
    });

    it("should generate a unique diagram ID for each render", async () => {
      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      await act(async () => {
        await result.current.renderDiagram();
      });

      const firstId = mockRender.mock.calls[0][0];
      const secondId = mockRender.mock.calls[1][0];

      expect(firstId).not.toBe(secondId);
      expect(firstId).toMatch(/^mermaid-/);
      expect(secondId).toMatch(/^mermaid-/);
    });
  });

  describe("Mermaid options", () => {
    it("should apply a custom theme", async () => {
      const { result } = renderHook(() =>
        useMermaid("graph TD; A-->B", { theme: "forest" }),
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockInitialize).toHaveBeenLastCalledWith(
        expect.objectContaining({
          theme: "forest",
        }),
      );
    });

    it("should apply a custom security level", async () => {
      const { result } = renderHook(() =>
        useMermaid("graph TD; A-->B", {
          securityLevel: "loose",
        }),
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockInitialize).toHaveBeenLastCalledWith(
        expect.objectContaining({
          securityLevel: "loose",
        }),
      );
    });

    it("should apply custom flowchart options", async () => {
      const { result } = renderHook(() =>
        useMermaid("graph TD; A-->B", {
          flowchart: {
            curve: "linear",
            nodeSpacing: 80,
            rankSpacing: 100,
          },
        }),
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockInitialize).toHaveBeenLastCalledWith(
        expect.objectContaining({
          flowchart: {
            curve: "linear",
            nodeSpacing: 80,
            rankSpacing: 100,
          },
        }),
      );
    });

    it("should preserve default flowchart options when only some are overridden", async () => {
      const { result } = renderHook(() =>
        useMermaid("graph TD; A-->B", {
          flowchart: {
            nodeSpacing: 80,
          },
        }),
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockInitialize).toHaveBeenLastCalledWith(
        expect.objectContaining({
          flowchart: {
            curve: "basis",
            nodeSpacing: 80,
            rankSpacing: 50,
          },
        }),
      );
    });
  });

  describe("Empty input", () => {
    it("should not render when code is empty", async () => {
      const { result } = renderHook(() => useMermaid(""));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockRender).not.toHaveBeenCalled();
      expect(result.current.status).toBe("idle");
      expect(result.current.svg).toBe("");
      expect(result.current.error).toBeNull();
    });

    it("should not render when code contains only whitespace", async () => {
      const { result } = renderHook(() => useMermaid("   \n  "));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mockRender).not.toHaveBeenCalled();
      expect(result.current.status).toBe("idle");
    });

    it("should clear previous SVG when rendering empty code", async () => {
      const { result, rerender } = renderHook(
        ({ code }) => useMermaid(code),
        {
          initialProps: { code: "graph TD; A-->B" },
        },
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.svg).toBe(mockSvg);

      rerender({ code: "" });

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.svg).toBe("");
      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
    });
  });

  describe("Error handling", () => {
    it("should handle rendering errors", async () => {
      mockRender.mockRejectedValueOnce(new Error("Invalid Mermaid syntax"));

      const { result } = renderHook(() => useMermaid("invalid diagram"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe("Invalid Mermaid syntax");
      expect(result.current.svg).toBe("");
    });

    it("should handle non-Error rejection values", async () => {
      mockRender.mockRejectedValueOnce("Unknown rendering error");

      const { result } = renderHook(() => useMermaid("invalid diagram"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("error");
      expect(result.current.error).toBe(
        "Unable to render Mermaid diagram.",
      );
      expect(result.current.svg).toBe("");
    });

    it("should clear the previous error when rendering starts", async () => {
      mockRender.mockRejectedValueOnce(new Error("First error"));

      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.error).toBe("First error");

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.error).toBeNull();
      expect(result.current.status).toBe("success");
    });
  });

  describe("Reset diagram", () => {
    it("should reset SVG, status and error", async () => {
      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("success");

      act(() => {
        result.current.resetDiagram();
      });

      expect(result.current.svg).toBe("");
      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
    });

    it("should invalidate an ongoing render when reset is called", async () => {
      let resolveRender!: (value: RenderResult) => void;

      mockRender.mockImplementationOnce(
        () =>
          new Promise<RenderResult>((resolve) => {
            resolveRender = resolve;
          }),
      );

      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      let renderPromise!: Promise<void>;

      act(() => {
        renderPromise = result.current.renderDiagram();
      });

      expect(result.current.status).toBe("rendering");

      act(() => {
        result.current.resetDiagram();
      });

      await act(async () => {
        resolveRender(createRenderResult());
        await renderPromise;
      });

      expect(result.current.svg).toBe("");
      expect(result.current.status).toBe("idle");
      expect(result.current.error).toBeNull();
    });
  });

  describe("Stale render protection", () => {
    it("should ignore an older render when a newer render completes first", async () => {
      let resolveFirst!: (value: RenderResult) => void;
      let resolveSecond!: (value: RenderResult) => void;

      mockRender
        .mockImplementationOnce(
          () =>
            new Promise<RenderResult>((resolve) => {
              resolveFirst = resolve;
            }),
        )
        .mockImplementationOnce(
          () =>
            new Promise<RenderResult>((resolve) => {
              resolveSecond = resolve;
            }),
        );

      const { result } = renderHook(() => useMermaid("graph TD; A-->B"));

      let firstPromise!: Promise<void>;
      let secondPromise!: Promise<void>;

      act(() => {
        firstPromise = result.current.renderDiagram();
      });

      act(() => {
        secondPromise = result.current.renderDiagram();
      });

      await act(async () => {
        resolveSecond(createRenderResult("<svg>Second</svg>"));
        await secondPromise;
      });

      expect(result.current.svg).toBe("<svg>Second</svg>");

      await act(async () => {
        resolveFirst(createRenderResult("<svg>First</svg>"));
        await firstPromise;
      });

      expect(result.current.svg).toBe("<svg>Second</svg>");
      expect(result.current.status).toBe("success");
    });
  });

  describe("Cleanup", () => {
    it("should clear the scheduled timeout on unmount", async () => {
      const { unmount } = renderHook(() => useMermaid("graph TD; A-->B"));

      unmount();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });

      expect(mockRender).not.toHaveBeenCalled();
    });

    it("should invalidate an ongoing render on unmount", async () => {
      let resolveRender!: (value: RenderResult) => void;

      mockRender.mockImplementationOnce(
        () =>
          new Promise<RenderResult>((resolve) => {
            resolveRender = resolve;
          }),
      );

      const { result, unmount } = renderHook(() =>
        useMermaid("graph TD; A-->B"),
      );

      let renderPromise!: Promise<void>;

      act(() => {
        renderPromise = result.current.renderDiagram();
      });

      unmount();

      await act(async () => {
        resolveRender(createRenderResult());
        await renderPromise;
      });

      expect(mockRender).toHaveBeenCalledTimes(1);
    });
  });
});
