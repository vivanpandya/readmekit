
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import SplitResults, {
  type SplitResultItem,
} from "@/features/split-readme/components/split-results";

const MOCK_RESULTS: SplitResultItem[] = [
  {
    id: "intro",
    name: "01-introduction",
    content: "# Introduction\n\nThis is the project introduction.",
    description: "Project overview and introduction.",
  },
  {
    id: "installation",
    name: "02-installation.md",
    content: "# Installation\n\nInstall the dependencies.",
    description: "Installation instructions.",
  },
  {
    id: "usage",
    name: "03-usage",
    content: "# Usage\n\nRun the application.",
  },
];

describe("SplitResults", () => {
  const writeTextMock = vi.fn();
  const createObjectURLMock = vi.fn();
  const revokeObjectURLMock = vi.fn();
  const downloadedNames: string[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
    downloadedNames.length = 0;

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: writeTextMock,
      },
    });

    writeTextMock.mockResolvedValue(undefined);
    createObjectURLMock.mockReturnValue("blob:mock-url");

    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: createObjectURLMock,
      revokeObjectURL: revokeObjectURLMock,
    });

    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function (this: HTMLAnchorElement) {
        downloadedNames.push(this.download);
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof SplitResults>> = {},
  ) => {
    return render(
      <SplitResults
        results={MOCK_RESULTS}
        {...props}
      />,
    );
  };

  describe("Rendering", () => {
    it("should render the split results section", () => {
      renderComponent();

      expect(
        screen.getByRole("region", {
          name: "Markdown split results",
        }),
      ).toBeInTheDocument();

      expect(screen.getByText("Split Results")).toBeInTheDocument();
      expect(
        screen.getByText("Your README has been split successfully."),
      ).toBeInTheDocument();
    });

    it("should display the number of generated files", () => {
      renderComponent();

      expect(screen.getByText("3 files generated")).toBeInTheDocument();
    });

    it("should render all generated file names with .md extension", () => {
      renderComponent();

      expect(screen.getByText("01-introduction.md")).toBeInTheDocument();
      expect(screen.getByText("02-installation.md")).toBeInTheDocument();
      expect(screen.getByText("03-usage.md")).toBeInTheDocument();
    });

    it("should not append another .md extension to an existing .md filename", () => {
      renderComponent();

      expect(screen.getByText("02-installation.md")).toBeInTheDocument();
      expect(screen.queryByText("02-installation.md.md")).not.toBeInTheDocument();
    });

    it("should display the default original file name", () => {
      renderComponent();

      expect(screen.getByText("README")).toBeInTheDocument();
    });

    it("should display a custom original file name", () => {
      renderComponent({ originalFileName: "PROJECT-README" });

      expect(screen.getByText("PROJECT-README")).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-split-class",
      });

      expect(container.firstChild).toHaveClass("custom-split-class");
    });

    it("should render file descriptions when provided", () => {
      renderComponent();

      expect(
        screen.getByText("Project overview and introduction."),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Installation instructions."),
      ).toBeInTheDocument();
    });

    it("should not render a description when it is not provided", () => {
      renderComponent();

      expect(
        screen.queryByText("Description unavailable"),
      ).not.toBeInTheDocument();
    });
  });

  describe("Empty results", () => {
    it("should display the empty results message", () => {
      renderComponent({ results: [] });

      expect(
        screen.getByText("No split results available"),
      ).toBeInTheDocument();
    });

    it("should display instructions when there are no results", () => {
      renderComponent({ results: [] });

      expect(
        screen.getByText(
          "Upload a README and configure your split settings to get started.",
        ),
      ).toBeInTheDocument();
    });

    it("should not render the results actions when results are empty", () => {
      renderComponent({ results: [] });

      expect(
        screen.queryByRole("button", { name: "Download All Files" }),
      ).not.toBeInTheDocument();
    });

    it("should apply a custom className in the empty state", () => {
      const { container } = renderComponent({
        results: [],
        className: "empty-state-class",
      });

      expect(container.firstChild).toHaveClass("empty-state-class");
    });
  });

  describe("Summary statistics", () => {
    it("should display the total number of files", () => {
      renderComponent();

      const totalFiles = screen
        .getByText("Total files")
        .parentElement?.parentElement;

      expect(totalFiles).toHaveTextContent("3");
    });

    it("should calculate the total word count", () => {
      renderComponent();

      const expectedWords = MOCK_RESULTS.reduce((total, item) => {
        const trimmed = item.content.trim();
        return total + (trimmed ? trimmed.split(/\s+/).length : 0);
      }, 0);

      const totalWords = screen
        .getByText("Total words")
        .parentElement?.parentElement;

      expect(totalWords).toHaveTextContent(String(expectedWords));
    });

    it("should calculate the total character count", () => {
      renderComponent();

      const expectedCharacters = MOCK_RESULTS.reduce(
        (total, item) => total + item.content.length,
        0,
      );

      const characters = screen
        .getByText("Characters")
        .parentElement?.parentElement;

      expect(characters).toHaveTextContent(String(expectedCharacters));
    });
  });

  describe("File expansion and collapse", () => {
    it("should expand the first result by default", () => {
      renderComponent();

      expect(
        screen.getByText("Markdown Preview"),
      ).toBeInTheDocument();

      expect(
        screen.getByText(MOCK_RESULTS[0].content),
      ).toBeInTheDocument();
    });

    it("should collapse an expanded result", () => {
      renderComponent();

      fireEvent.click(screen.getByTitle("Collapse"));

      expect(
        screen.queryByText(MOCK_RESULTS[0].content),
      ).not.toBeInTheDocument();
    });

    it("should expand a collapsed result", () => {
      renderComponent();

      fireEvent.click(screen.getByTitle("Collapse"));

      fireEvent.click(
        screen.getByRole("button", { name: /02-installation\.md/i }),
      );

      expect(
        screen.getByText(MOCK_RESULTS[1].content),
      ).toBeInTheDocument();
    });

    it("should show the correct preview after expanding another file", () => {
      renderComponent();

      fireEvent.click(screen.getByTitle("Collapse"));

      fireEvent.click(
        screen.getByRole("button", { name: /03-usage\.md/i }),
      );

      expect(
        screen.getByText(MOCK_RESULTS[2].content),
      ).toBeInTheDocument();
    });

    it("should display Empty file for an expanded result with empty content", () => {
      renderComponent({
        results: [
          {
            id: "empty",
            name: "empty",
            content: "",
          },
        ],
      });

      expect(screen.getByText("Empty file")).toBeInTheDocument();
    });
  });

  describe("Copy Markdown", () => {
    it("should copy the selected file content to clipboard", async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByTitle("Copy Markdown"));
      });

      expect(writeTextMock).toHaveBeenCalledWith(
        MOCK_RESULTS[0].content,
      );
    });

    it("should show the copied state after successful copying", async () => {
      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByTitle("Copy Markdown"));
      });

      expect(
        screen.getByTitle("Copy Markdown"),
      ).toBeInTheDocument();

      expect(
        screen.getByTitle("Copy Markdown").querySelector("svg"),
      ).toBeInTheDocument();
    });

    it("should handle clipboard errors", async () => {
      writeTextMock.mockRejectedValueOnce(
        new Error("Clipboard unavailable"),
      );

      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByTitle("Copy Markdown"));
      });

      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    it("should reset copied state after two seconds", async () => {
      vi.useFakeTimers();

      renderComponent();

      await act(async () => {
        fireEvent.click(screen.getByTitle("Copy Markdown"));
        await Promise.resolve();
      });

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(screen.getByTitle("Copy Markdown")).toBeInTheDocument();
    });
  });

  describe("Individual file download", () => {
    it("should create a Markdown Blob for the selected file", () => {
      renderComponent();

      fireEvent.click(screen.getByTitle("Download Markdown"));

      expect(createObjectURLMock).toHaveBeenCalledTimes(1);

      const blob = createObjectURLMock.mock.calls[0][0] as Blob;

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe("text/markdown;charset=utf-8");
    });

    it("should download a filename with the .md extension", () => {
      renderComponent();

      fireEvent.click(screen.getByTitle("Download Markdown"));

      expect(downloadedNames).toEqual(["01-introduction.md"]);
    });

    it("should not append another .md extension", () => {
      renderComponent();

      fireEvent.click(
        screen.getAllByTitle("Download Markdown")[1],
      );

      expect(downloadedNames).toEqual(["02-installation.md"]);
    });

    it("should revoke the object URL after one second", () => {
      vi.useFakeTimers();

      renderComponent();

      fireEvent.click(screen.getByTitle("Download Markdown"));

      expect(revokeObjectURLMock).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(revokeObjectURLMock).toHaveBeenCalledWith("blob:mock-url");
    });
  });

  describe("Download all files", () => {
    it("should render the Download All Files button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: "Download All Files" }),
      ).toBeInTheDocument();
    });

    it("should download all generated files with staggered timing", () => {
      vi.useFakeTimers();

      renderComponent();

      fireEvent.click(
        screen.getByRole("button", { name: "Download All Files" }),
      );

      expect(createObjectURLMock).not.toHaveBeenCalled();

      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(downloadedNames).toEqual(["01-introduction.md"]);

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(downloadedNames).toEqual([
        "01-introduction.md",
        "02-installation.md",
      ]);

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(downloadedNames).toEqual([
        "01-introduction.md",
        "02-installation.md",
        "03-usage.md",
      ]);

      expect(createObjectURLMock).toHaveBeenCalledTimes(3);
    });
  });

  describe("Reset action", () => {
    it("should render the reset button when onReset is provided", () => {
      renderComponent({ onReset: vi.fn() });

      expect(
        screen.getByRole("button", { name: "Split another README" }),
      ).toBeInTheDocument();
    });

    it("should not render the reset button when onReset is omitted", () => {
      renderComponent();

      expect(
        screen.queryByRole("button", { name: "Split another README" }),
      ).not.toBeInTheDocument();
    });

    it("should call onReset when the reset button is clicked", () => {
      const onReset = vi.fn();

      renderComponent({ onReset });

      fireEvent.click(
        screen.getByRole("button", { name: "Split another README" }),
      );

      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });
});
