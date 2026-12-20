
 // @vitest-environment jsdom

import { createElement } from "react";
import "@testing-library/jest-dom/vitest";

import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import mermaid from "mermaid";

import DiagramEditor from "../../../src/features/mermaid-editor/components/diagram-editor";
import DiagramTemplates from "../../../src/features/mermaid-editor/components/diagram-templates";
import DiagramExport from "../../../src/features/mermaid-editor/components/diagram-export";
import { useMermaid } from "../../../src/features/mermaid-editor/hooks/use-mermaid";

/**
 * Mock Mermaid rendering engine.
 */
vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(),
  },
}));

const VALID_DIAGRAM = `flowchart TD
  A[Start] --> B[Process]
  B --> C[End]`;

const MOCK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <text x="10" y="30">ReadmeKit Diagram</text>
</svg>`;

/**
 * Use Mermaid's actual return type.
 * This avoids type conflicts when mocking render().
 */
type MermaidRenderResult = Awaited<
  ReturnType<typeof mermaid.render>
>;

const MOCK_RENDER_RESULT = {
  svg: MOCK_SVG,
  bindFunctions: undefined,
} as MermaidRenderResult;

describe("Mermaid Diagram Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    vi.mocked(mermaid.render).mockResolvedValue(
      MOCK_RENDER_RESULT
    );
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // --------------------------------------------------
  // MERMAID RENDERING
  // --------------------------------------------------

  describe("Mermaid Rendering", () => {
    it("should initialize Mermaid with the default configuration", () => {
      renderHook(() => useMermaid(VALID_DIAGRAM));

      expect(mermaid.initialize).toHaveBeenCalledWith(
        expect.objectContaining({
          startOnLoad: false,
          theme: "dark",
          securityLevel: "strict",
          suppressErrorRendering: true,
        })
      );
    });

    it("should render a valid Mermaid diagram", async () => {
      const { result } = renderHook(() =>
        useMermaid(VALID_DIAGRAM)
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mermaid.render).toHaveBeenCalledOnce();

      expect(mermaid.render).toHaveBeenCalledWith(
        expect.stringContaining("mermaid-"),
        VALID_DIAGRAM
      );

      expect(result.current.status).toBe("success");
      expect(result.current.svg).toBe(MOCK_SVG);
      expect(result.current.error).toBeNull();
    });

    it("should enter rendering state before completing conversion", async () => {
      let resolveRender!: (
        value: MermaidRenderResult
      ) => void;

      const pendingRender = new Promise<MermaidRenderResult>(
        (resolve) => {
          resolveRender = resolve;
        }
      );

      vi.mocked(mermaid.render).mockReturnValue(pendingRender);

      const { result } = renderHook(() =>
        useMermaid(VALID_DIAGRAM)
      );

      let renderPromise!: Promise<void>;

      act(() => {
        renderPromise = result.current.renderDiagram();
      });

      expect(result.current.status).toBe("rendering");

      await act(async () => {
        resolveRender(MOCK_RENDER_RESULT);
        await renderPromise;
      });

      expect(result.current.status).toBe("success");
      expect(result.current.svg).toBe(MOCK_SVG);
    });

    it("should handle invalid Mermaid syntax", async () => {
      vi.mocked(mermaid.render).mockRejectedValue(
        new Error("Syntax error in Mermaid diagram")
      );

      const { result } = renderHook(() =>
        useMermaid("invalid mermaid syntax")
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("error");
      expect(result.current.svg).toBe("");

      expect(result.current.error).toBe(
        "Syntax error in Mermaid diagram"
      );
    });

    it("should handle unexpected rendering errors", async () => {
      vi.mocked(mermaid.render).mockRejectedValue(
        "Unexpected rendering failure"
      );

      const { result } = renderHook(() =>
        useMermaid(VALID_DIAGRAM)
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("error");

      expect(result.current.error).toBe(
        "Unable to render Mermaid diagram."
      );
    });

    it("should return to idle when the diagram source is empty", async () => {
      const { result } = renderHook(() => useMermaid(""));

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.svg).toBe("");
      expect(result.current.error).toBeNull();

      expect(mermaid.render).not.toHaveBeenCalled();
    });

    it("should reset the diagram state", async () => {
      const { result } = renderHook(() =>
        useMermaid(VALID_DIAGRAM)
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(result.current.status).toBe("success");

      act(() => {
        result.current.resetDiagram();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.svg).toBe("");
      expect(result.current.error).toBeNull();
    });

    it("should use custom rendering options", async () => {
      const { result } = renderHook(() =>
        useMermaid(VALID_DIAGRAM, {
          theme: "forest",
          securityLevel: "strict",
          flowchart: {
            curve: "linear",
            nodeSpacing: 80,
            rankSpacing: 70,
          },
        })
      );

      await act(async () => {
        await result.current.renderDiagram();
      });

      expect(mermaid.initialize).toHaveBeenLastCalledWith(
        expect.objectContaining({
          theme: "forest",
          securityLevel: "strict",
          flowchart: expect.objectContaining({
            curve: "linear",
            nodeSpacing: 80,
            rankSpacing: 70,
          }),
        })
      );
    });
  });

  // --------------------------------------------------
  // DIAGRAM EDITOR
  // --------------------------------------------------

  describe("Diagram Editor", () => {
    it("should display the supplied Mermaid source", () => {
      render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange: vi.fn(),
        })
      );

      expect(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        })
      ).toHaveValue(VALID_DIAGRAM);
    });

    it("should notify the parent when source code changes", () => {
      const onChange = vi.fn();

      render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange,
        })
      );

      fireEvent.change(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        }),
        {
          target: {
            value: "flowchart LR\nA --> B",
          },
        }
      );

      expect(onChange).toHaveBeenCalledWith(
        "flowchart LR\nA --> B"
      );
    });

    it("should insert two spaces when the Tab key is pressed", () => {
      const onChange = vi.fn();

      vi.stubGlobal(
        "requestAnimationFrame",
        (_callback: FrameRequestCallback) => 1
      );

      render(
        createElement(DiagramEditor, {
          value: "flowchart TD",
          onChange,
        })
      );

      const editor = screen.getByRole("textbox", {
        name: "Mermaid diagram source code",
      }) as HTMLTextAreaElement;

      editor.setSelectionRange(12, 12);

      fireEvent.keyDown(editor, {
        key: "Tab",
      });

      expect(onChange).toHaveBeenCalledWith(
        "flowchart TD  "
      );
    });

    it("should call the reset callback", () => {
      const onReset = vi.fn();

      render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange: vi.fn(),
          onReset,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Reset diagram",
        })
      );

      expect(onReset).toHaveBeenCalledOnce();
    });

    it("should disable editing when readOnly is enabled", () => {
      render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange: vi.fn(),
          readOnly: true,
        })
      );

      expect(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        })
      ).toHaveAttribute("readonly");
    });

    it("should disable editing when disabled is enabled", () => {
      render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange: vi.fn(),
          disabled: true,
        })
      );

      expect(
        screen.getByRole("textbox", {
          name: "Mermaid diagram source code",
        })
      ).toBeDisabled();
    });

    it("should toggle fullscreen mode", () => {
      const { container } = render(
        createElement(DiagramEditor, {
          value: VALID_DIAGRAM,
          onChange: vi.fn(),
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Fullscreen",
        })
      );

      expect(
        screen.getByRole("button", {
          name: "Exit fullscreen",
        })
      ).toBeInTheDocument();

      expect(
        container.querySelector("section")
      ).toHaveClass("fixed");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Exit fullscreen",
        })
      );

      expect(
        container.querySelector("section")
      ).toHaveClass("relative");
    });
  });

  // --------------------------------------------------
  // DIAGRAM TEMPLATES
  // --------------------------------------------------

  describe("Diagram Templates", () => {
    it("should display available diagram templates", () => {
      const { container } = render(
        createElement(DiagramTemplates, {
          onSelect: vi.fn(),
        })
      );

      expect(
        screen.getByRole("region", {
          name: "Mermaid diagram templates",
        })
      ).toBeInTheDocument();

      expect(
        container.querySelectorAll("button[aria-pressed]").length
      ).toBeGreaterThan(0);
    });

    it("should select a template and notify the parent", () => {
      const onSelect = vi.fn();

      const { container } = render(
        createElement(DiagramTemplates, {
          onSelect,
        })
      );

      const templateButton = container.querySelector(
        'button[aria-pressed]'
      ) as HTMLButtonElement;

      expect(templateButton).not.toBeNull();

      fireEvent.click(templateButton);

      expect(onSelect).toHaveBeenCalledOnce();

      expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          category: expect.any(String),
        })
      );

      expect(templateButton).toHaveAttribute(
        "aria-pressed",
        "true"
      );
    });

    it("should filter templates using the search field", () => {
      render(
        createElement(DiagramTemplates, {
          onSelect: vi.fn(),
        })
      );

      const search = screen.getByRole("searchbox", {
        name: "Search diagram templates",
      });

      fireEvent.change(search, {
        target: {
          value: "flowchart",
        },
      });

      expect(
        screen.getByText(/Showing \d+ of \d+ templates/)
      ).toBeInTheDocument();
    });

    it("should display an empty state when no templates match", () => {
      render(
        createElement(DiagramTemplates, {
          onSelect: vi.fn(),
        })
      );

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search diagram templates",
        }),
        {
          target: {
            value: "no-template-with-this-name",
          },
        }
      );

      expect(
        screen.getByText("No templates found")
      ).toBeInTheDocument();
    });

    it("should collapse and expand the template section", () => {
      render(
        createElement(DiagramTemplates, {
          onSelect: vi.fn(),
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Collapse templates",
        })
      );

      expect(
        screen.getByRole("button", {
          name: "Expand templates",
        })
      ).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Expand templates",
        })
      );

      expect(
        screen.getByRole("button", {
          name: "Collapse templates",
        })
      ).toHaveAttribute("aria-expanded", "true");
    });

    it("should not select templates when the component is disabled", () => {
      const onSelect = vi.fn();

      const { container } = render(
        createElement(DiagramTemplates, {
          onSelect,
          disabled: true,
        })
      );

      const templateButton = container.querySelector(
        'button[aria-pressed]'
      ) as HTMLButtonElement;

      fireEvent.click(templateButton);

      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  // --------------------------------------------------
  // DIAGRAM EXPORT
  // --------------------------------------------------

  describe("Diagram Export", () => {
    it("should disable exports when the source is empty", () => {
      render(
        createElement(DiagramExport, {
          code: "",
          svg: MOCK_SVG,
        })
      );

      const exportButtons = screen.getAllByRole("button", {
        name: "Export",
      });

      expect(exportButtons).toHaveLength(3);

      exportButtons.forEach((button) => {
        expect(button).toBeDisabled();
      });
    });

    it("should disable SVG and PNG exports when no SVG is available", () => {
      render(
        createElement(DiagramExport, {
          code: VALID_DIAGRAM,
        })
      );

      const sourceTitle = screen.getByText("Mermaid Source");
      const sourceRow = sourceTitle.parentElement?.parentElement;

      expect(
        sourceRow?.querySelector("button")
      ).toBeEnabled();

      const exportButtons = screen.getAllByRole("button", {
        name: "Export",
      });

      expect(exportButtons[0]).toBeDisabled();
      expect(exportButtons[1]).toBeDisabled();
    });

    it("should export Mermaid source as an MMD file", async () => {
      const createObjectURL = vi.fn(
        () => "blob:mock-diagram"
      );

      const revokeObjectURL = vi.fn();

      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(() => {});

      vi.stubGlobal("URL", {
        createObjectURL,
        revokeObjectURL,
      });

      render(
        createElement(DiagramExport, {
          code: VALID_DIAGRAM,
          fileName: "readmekit-diagram",
        })
      );

      const sourceTitle = screen.getByText("Mermaid Source");
      const sourceRow = sourceTitle.parentElement?.parentElement;
      const exportButton = sourceRow?.querySelector("button");

      expect(exportButton).not.toBeNull();

      await act(async () => {
        fireEvent.click(exportButton!);
      });

      expect(createObjectURL).toHaveBeenCalledOnce();
      expect(clickSpy).toHaveBeenCalledOnce();

      expect(screen.getByRole("status")).toHaveTextContent(
        "MMD export completed successfully."
      );

      clickSpy.mockRestore();
    });

    it("should disable SVG export when no rendered SVG is available", () => {
      render(
        createElement(DiagramExport, {
          code: VALID_DIAGRAM,
        })
      );

      const svgTitle = screen.getByText("SVG Vector");
      const svgRow = svgTitle.parentElement?.parentElement;
      const svgButton = svgRow?.querySelector("button");

      expect(svgButton).toBeDisabled();
    });

    it("should disable all export actions when the component is disabled", () => {
      render(
        createElement(DiagramExport, {
          code: VALID_DIAGRAM,
          svg: MOCK_SVG,
          disabled: true,
        })
      );

      screen.getAllByRole("button", {
        name: "Export",
      }).forEach((button) => {
        expect(button).toBeDisabled();
      });
    });
  });
});
