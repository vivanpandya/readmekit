
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import FormatterResults from "@/features/readme-formatter/components/formatter-results";

const ORIGINAL_CONTENT = "#hello\n\nThis is   a test.";
const FORMATTED_CONTENT = "# Hello\n\nThis is a test.";

describe("FormatterResults", () => {
  const writeTextMock = vi.fn();
  const createObjectURLMock = vi.fn();
  const revokeObjectURLMock = vi.fn();
  const anchorClickMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: writeTextMock,
      },
    });

    writeTextMock.mockResolvedValue(undefined);
    createObjectURLMock.mockReturnValue("blob:mock-url");

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectURLMock,
    });

    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectURLMock,
    });

    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      anchorClickMock,
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();

    delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
    delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof FormatterResults>> = {},
  ) => {
    return render(
      <FormatterResults
        originalContent={ORIGINAL_CONTENT}
        formattedContent={FORMATTED_CONTENT}
        {...props}
      />,
    );
  };

  describe("Rendering", () => {
    it("should render the formatting results section", () => {
      renderComponent();

      expect(
        screen.getByRole("region", {
          name: "Markdown formatting results",
        }),
      ).toBeInTheDocument();

      expect(screen.getByText("Formatting Results")).toBeInTheDocument();
      expect(screen.getByText("Formatting complete")).toBeInTheDocument();
    });

    it("should render the formatted content by default", () => {
      renderComponent();

      expect(screen.getByText(FORMATTED_CONTENT)).toBeInTheDocument();
      expect(screen.queryByText(ORIGINAL_CONTENT)).not.toBeInTheDocument();
    });

    it("should render the default file name", () => {
      renderComponent();

      expect(screen.getByText("README.md")).toBeInTheDocument();
    });

    it("should render a custom file name", () => {
      renderComponent({ fileName: "PROJECT.md" });

      expect(screen.getByText("PROJECT.md")).toBeInTheDocument();
    });

    it("should apply the custom className", () => {
      const { container } = renderComponent({
        className: "custom-test-class",
      });

      expect(container.firstChild).toHaveClass("custom-test-class");
    });

    it("should render the reset button when onReset is provided", () => {
      renderComponent({ onReset: vi.fn() });

      expect(
        screen.getByRole("button", { name: "Format another README" }),
      ).toBeInTheDocument();
    });

    it("should not render the reset button when onReset is omitted", () => {
      renderComponent();

      expect(
        screen.queryByRole("button", { name: "Format another README" }),
      ).not.toBeInTheDocument();
    });
  });

  describe("Formatting statistics", () => {
    it("should display the correct character count", () => {
      renderComponent();

      const charactersCard = screen
        .getByText("Characters")
        .parentElement?.parentElement;

      expect(charactersCard).toHaveTextContent(
        String(FORMATTED_CONTENT.length),
      );
    });

    it("should display the correct word count", () => {
      renderComponent();

      const wordsCard = screen
        .getByText("Words")
        .parentElement?.parentElement;

      const expectedWords = FORMATTED_CONTENT.trim().split(/\s+/).length;

      expect(wordsCard).toHaveTextContent(String(expectedWords));
    });

    it("should display the correct line count", () => {
      renderComponent();

      const linesCard = screen
        .getByText("Lines")
        .parentElement?.parentElement;

      const expectedLines = FORMATTED_CONTENT.split("\n").length;

      expect(linesCard).toHaveTextContent(String(expectedLines));
    });

    it("should display zero words for empty formatted content", () => {
      renderComponent({ formattedContent: "" });

      const wordsCard = screen
        .getByText("Words")
        .parentElement?.parentElement;

      expect(wordsCard).toHaveTextContent("0");
    });

    it("should display zero lines for empty formatted content", () => {
      renderComponent({ formattedContent: "" });

      const linesCard = screen
        .getByText("Lines")
        .parentElement?.parentElement;

      expect(linesCard).toHaveTextContent("0");
    });
  });

  describe("Formatting comparison", () => {
    it("should show Changes applied when content is different", () => {
      renderComponent();

      expect(screen.getByText("Changes applied")).toBeInTheDocument();
    });

    it("should show Already formatted when both contents are identical", () => {
      renderComponent({
        originalContent: FORMATTED_CONTENT,
        formattedContent: FORMATTED_CONTENT,
      });

      expect(screen.getByText("Already formatted")).toBeInTheDocument();
    });
  });

  describe("Preview tabs", () => {
    it("should show formatted content by default", () => {
      renderComponent();

      expect(screen.getByText("Formatted Markdown")).toBeInTheDocument();
      expect(screen.getByText(FORMATTED_CONTENT)).toBeInTheDocument();
    });

    it("should switch to original content when Original tab is clicked", () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: "Original" }));

      expect(screen.getByText("Original Markdown")).toBeInTheDocument();
      expect(screen.getByText(ORIGINAL_CONTENT)).toBeInTheDocument();
    });

    it("should switch back to formatted content", () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: "Original" }));
      fireEvent.click(screen.getByRole("button", { name: "Formatted" }));

      expect(screen.getByText("Formatted Markdown")).toBeInTheDocument();
      expect(screen.getByText(FORMATTED_CONTENT)).toBeInTheDocument();
    });

    it("should display the empty content message", () => {
      renderComponent({ formattedContent: "" });

      expect(screen.getByText("No content available.")).toBeInTheDocument();
    });
  });

  describe("Copy Markdown", () => {
    it("should copy the formatted content to clipboard", async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: "Copy Markdown" }),
        );
      });

      expect(writeTextMock).toHaveBeenCalledWith(FORMATTED_CONTENT);
    });

    it("should show Copied! after successful copying", async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: "Copy Markdown" }),
        );
      });

      expect(
        screen.getByRole("button", { name: "Copied!" }),
      ).toBeInTheDocument();
    });

    it("should reset the copied state after two seconds", async () => {
      vi.useFakeTimers();

      renderComponent();

      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: "Copy Markdown" }),
        );
        await Promise.resolve();
      });

      expect(screen.getByText("Copied!")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(
        screen.getByRole("button", { name: "Copy Markdown" }),
      ).toBeInTheDocument();
    });

    it("should handle clipboard errors", async () => {
      writeTextMock.mockRejectedValueOnce(new Error("Clipboard unavailable"));

      renderComponent();

      await act(async () => {
        fireEvent.click(
          screen.getByRole("button", { name: "Copy Markdown" }),
        );
      });

      expect(
        screen.getByRole("button", { name: "Copy Markdown" }),
      ).toBeInTheDocument();
    });

    it("should disable copying when formatted content is empty", () => {
      renderComponent({ formattedContent: "" });

      expect(
        screen.getByRole("button", { name: "Copy Markdown" }),
      ).toBeDisabled();
    });
  });

  describe("Download README", () => {
    it("should create a Blob with formatted Markdown content", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: "Download README.md" }),
      );

      expect(createObjectURLMock).toHaveBeenCalledTimes(1);

      const blob = createObjectURLMock.mock.calls[0][0] as Blob;

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe("text/markdown;charset=utf-8");
    });

    it("should download using the default README.md filename", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: "Download README.md" }),
      );

      expect(anchorClickMock).toHaveBeenCalledTimes(1);

      const anchor = document.querySelector(
        'a[download="README.md"]',
      );

      expect(anchor).not.toBeInTheDocument();
    });

    it("should append .md when the custom filename has no extension", () => {
      renderComponent({ fileName: "PROJECT" });

      fireEvent.click(
        screen.getByRole("button", { name: "Download README.md" }),
      );

      expect(
        document.querySelector('a[download="PROJECT.md"]'),
      ).not.toBeInTheDocument();

      expect(anchorClickMock).toHaveBeenCalledTimes(1);
    });

    it("should not append another extension when filename already ends with .md", () => {
      renderComponent({ fileName: "CUSTOM.md" });

      fireEvent.click(
        screen.getByRole("button", { name: "Download README.md" }),
      );

      expect(anchorClickMock).toHaveBeenCalledTimes(1);
    });

    it("should revoke the generated object URL after downloading", () => {
      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: "Download README.md" }),
      );

      expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:mock-url");
    });

    it("should disable downloading when formatted content is empty", () => {
      renderComponent({ formattedContent: "" });

      expect(
        screen.getByRole("button", { name: "Download README.md" }),
      ).toBeDisabled();
    });
  });

  describe("Reset action", () => {
    it("should call onReset when Format another README is clicked", () => {
      const onReset = vi.fn();

      renderComponent({ onReset });

      fireEvent.click(
        screen.getByRole("button", { name: "Format another README" }),
      );

      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });
});
