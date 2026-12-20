
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SplitSettingsPanel, {
  DEFAULT_SPLIT_SETTINGS,
  type SplitSettings,
} from "@/features/split-readme/components/split-settings";

describe("SplitSettingsPanel", () => {
  const createSettings = (
    overrides: Partial<SplitSettings> = {},
  ): SplitSettings => ({
    ...DEFAULT_SPLIT_SETTINGS,
    ...overrides,
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof SplitSettingsPanel>> = {},
  ) => {
    const settings = props.settings ?? createSettings();
    const onChange = props.onChange ?? vi.fn();

    const result = render(
      <SplitSettingsPanel
        settings={settings}
        onChange={onChange}
        {...props}
      />,
    );

    return { ...result, onChange, settings };
  };

  describe("Rendering", () => {
    it("should render the settings panel heading", () => {
      renderComponent();

      expect(screen.getByText("Split Settings")).toBeInTheDocument();
      expect(
        screen.getByText("Customize how your README is divided into files."),
      ).toBeInTheDocument();
    });

    it("should render all main sections", () => {
      renderComponent();

      expect(screen.getByText("Split Method")).toBeInTheDocument();
      expect(screen.getByText("Content Preservation")).toBeInTheDocument();
      expect(screen.getByText("Output Configuration")).toBeInTheDocument();
    });

    it("should render all four split methods", () => {
      renderComponent();

      expect(screen.getByRole("button", { name: /By Headings/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /By Characters/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /By Words/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /By Lines/i })).toBeInTheDocument();
    });

    it("should render content preservation options", () => {
      renderComponent();

      expect(screen.getByRole("checkbox", { name: /Preserve headings/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Include heading in each part/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Preserve code blocks/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Preserve tables/i })).toBeInTheDocument();
    });

    it("should render the output configuration options", () => {
      renderComponent();

      expect(screen.getByRole("checkbox", { name: /Add part numbers/i })).toBeInTheDocument();
      expect(screen.getByLabelText("Output filename prefix")).toBeInTheDocument();
    });

    it("should render the privacy note", () => {
      renderComponent();

      expect(
        screen.getByText(/Splitting happens locally in your browser/i),
      ).toBeInTheDocument();

      expect(
        screen.getByText(/content is never uploaded to a server/i),
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-split-settings",
      });

      expect(container.firstChild).toHaveClass("custom-split-settings");
    });
  });

  describe("Default settings", () => {
    it("should export the expected default settings", () => {
      expect(DEFAULT_SPLIT_SETTINGS).toEqual({
        splitMethod: "heading",
        headingLevel: 2,
        maxCharacters: 5000,
        maxWords: 1000,
        maxLines: 100,
        preserveHeadings: true,
        includeHeadingInParts: true,
        preserveCodeBlocks: true,
        preserveTables: true,
        addPartNumbers: true,
        outputFilePrefix: "README-part",
      });
    });

    it("should select heading split method by default", () => {
      renderComponent();

      expect(
        screen.getByLabelText("Split at heading level"),
      ).toHaveValue("2");
    });

    it("should display the default output filename prefix", () => {
      renderComponent();

      expect(screen.getByLabelText("Output filename prefix")).toHaveValue(
        "README-part",
      );
    });

    it("should display all preservation checkboxes as checked by default", () => {
      renderComponent();

      const labels = [
        /Preserve headings/i,
        /Include heading in each part/i,
        /Preserve code blocks/i,
        /Preserve tables/i,
        /Add part numbers/i,
      ];

      labels.forEach((label) => {
        expect(screen.getByRole("checkbox", { name: label })).toBeChecked();
      });
    });
  });

  describe("Split method selection", () => {
    it.each([
      ["By Headings", "heading"],
      ["By Characters", "characters"],
      ["By Words", "words"],
      ["By Lines", "lines"],
    ] as const)(
      "should select %s split method",
      (buttonName, splitMethod) => {
        const settings = createSettings();
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.click(
          screen.getByRole("button", { name: new RegExp(buttonName, "i") }),
        );

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          splitMethod,
        });
      },
    );

    it("should preserve other settings when the split method changes", () => {
      const settings = createSettings({ maxWords: 250 });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(screen.getByRole("button", { name: /By Words/i }));

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        splitMethod: "words",
      });
    });
  });

  describe("Heading configuration", () => {
    it("should display heading level selection for heading method", () => {
      renderComponent();

      expect(
        screen.getByLabelText("Split at heading level"),
      ).toBeInTheDocument();
    });

    it("should render all six heading levels", () => {
      renderComponent();

      const select = screen.getByLabelText("Split at heading level");

      expect(select.querySelectorAll("option")).toHaveLength(6);
    });

    it.each([1, 2, 3, 4, 5, 6] as const)(
      "should update heading level to H%s",
      (level) => {
        const settings = createSettings();
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.change(
          screen.getByLabelText("Split at heading level"),
          { target: { value: String(level) } },
        );

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          headingLevel: level,
        });
      },
    );

    it("should hide heading configuration when another split method is selected", () => {
      renderComponent({
        settings: createSettings({ splitMethod: "characters" }),
      });

      expect(
        screen.queryByLabelText("Split at heading level"),
      ).not.toBeInTheDocument();
    });
  });

  describe("Character limit", () => {
    it("should display character limit input for character method", () => {
      renderComponent({
        settings: createSettings({ splitMethod: "characters" }),
      });

      expect(
        screen.getByLabelText("Maximum characters per file"),
      ).toHaveValue(5000);
    });

    it("should update maximum characters", () => {
      const settings = createSettings({ splitMethod: "characters" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum characters per file"),
        { target: { value: "8000" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxCharacters: 8000,
      });
    });

    it("should enforce a minimum of 100 characters", () => {
      const settings = createSettings({ splitMethod: "characters" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum characters per file"),
        { target: { value: "50" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxCharacters: 100,
      });
    });

    it("should use 100 when character input is empty", () => {
      const settings = createSettings({ splitMethod: "characters" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum characters per file"),
        { target: { value: "" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxCharacters: 100,
      });
    });
  });

  describe("Word limit", () => {
    it("should display word limit input for word method", () => {
      renderComponent({
        settings: createSettings({ splitMethod: "words" }),
      });

      expect(screen.getByLabelText("Maximum words per file")).toHaveValue(1000);
    });

    it("should update maximum words", () => {
      const settings = createSettings({ splitMethod: "words" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum words per file"),
        { target: { value: "500" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxWords: 500,
      });
    });

    it("should enforce a minimum of 10 words", () => {
      const settings = createSettings({ splitMethod: "words" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum words per file"),
        { target: { value: "5" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxWords: 10,
      });
    });

    it("should use 10 when word input is empty", () => {
      const settings = createSettings({ splitMethod: "words" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum words per file"),
        { target: { value: "" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxWords: 10,
      });
    });
  });

  describe("Line limit", () => {
    it("should display line limit input for line method", () => {
      renderComponent({
        settings: createSettings({ splitMethod: "lines" }),
      });

      expect(screen.getByLabelText("Maximum lines per file")).toHaveValue(100);
    });

    it("should update maximum lines", () => {
      const settings = createSettings({ splitMethod: "lines" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum lines per file"),
        { target: { value: "200" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxLines: 200,
      });
    });

    it("should enforce a minimum of 5 lines", () => {
      const settings = createSettings({ splitMethod: "lines" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum lines per file"),
        { target: { value: "2" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxLines: 5,
      });
    });

    it("should use 5 when line input is empty", () => {
      const settings = createSettings({ splitMethod: "lines" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Maximum lines per file"),
        { target: { value: "" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        maxLines: 5,
      });
    });
  });

  describe("Content preservation toggles", () => {
    const toggleCases = [
      ["Preserve headings", "preserveHeadings"],
      ["Include heading in each part", "includeHeadingInParts"],
      ["Preserve code blocks", "preserveCodeBlocks"],
      ["Preserve tables", "preserveTables"],
      ["Add part numbers", "addPartNumbers"],
    ] as const;

    it.each(toggleCases)(
      "should update %s",
      (label, key) => {
        const settings = createSettings();
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(label, "i") }));

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          [key]: false,
        });
      },
    );

    it("should disable Include heading in each part when Preserve headings is false", () => {
      renderComponent({
        settings: createSettings({ preserveHeadings: false }),
      });

      expect(
        screen.getByRole("checkbox", {
          name: /Include heading in each part/i,
        }),
      ).toBeDisabled();
    });

    it("should enable Include heading in each part when Preserve headings is true", () => {
      renderComponent({
        settings: createSettings({ preserveHeadings: true }),
      });

      expect(
        screen.getByRole("checkbox", {
          name: /Include heading in each part/i,
        }),
      ).toBeEnabled();
    });

    it("should preserve other settings when a toggle changes", () => {
      const settings = createSettings();
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(
        screen.getByRole("checkbox", { name: /Preserve code blocks/i }),
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        preserveCodeBlocks: false,
      });
    });
  });

  describe("Output filename prefix", () => {
    it("should update the output filename prefix", () => {
      const settings = createSettings();
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.change(
        screen.getByLabelText("Output filename prefix"),
        { target: { value: "My-README" } },
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        outputFilePrefix: "My-README",
      });
    });

    it("should show the filename preview with part numbers enabled", () => {
      renderComponent({
        settings: createSettings({
          outputFilePrefix: "Project",
          addPartNumbers: true,
        }),
      });

      expect(screen.getByText("Example: Project-1.md")).toBeInTheDocument();
    });

    it("should show the filename preview without part numbers", () => {
      renderComponent({
        settings: createSettings({
          outputFilePrefix: "Project",
          addPartNumbers: false,
        }),
      });

      expect(screen.getByText("Example: Project.md")).toBeInTheDocument();
    });

    it("should use the default prefix in preview when the prefix is empty", () => {
      renderComponent({
        settings: createSettings({ outputFilePrefix: "" }),
      });

      expect(
        screen.getByText("Example: README-part-1.md"),
      ).toBeInTheDocument();
    });

    it("should limit the prefix input to 50 characters", () => {
      renderComponent();

      expect(screen.getByLabelText("Output filename prefix")).toHaveAttribute(
        "maxLength",
        "50",
      );
    });
  });

  describe("Reset defaults", () => {
    it("should render reset button when onReset is provided", () => {
      renderComponent({ onReset: vi.fn() });

      expect(
        screen.getByRole("button", { name: /Reset defaults/i }),
      ).toBeInTheDocument();
    });

    it("should not render reset button when onReset is omitted", () => {
      renderComponent();

      expect(
        screen.queryByRole("button", { name: /Reset defaults/i }),
      ).not.toBeInTheDocument();
    });

    it("should call onReset when reset button is clicked", () => {
      const onReset = vi.fn();

      renderComponent({ onReset });

      fireEvent.click(
        screen.getByRole("button", { name: /Reset defaults/i }),
      );

      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });

  describe("Disabled state", () => {
    it("should disable all split method buttons", () => {
      renderComponent({ disabled: true });

      ["By Headings", "By Characters", "By Words", "By Lines"].forEach(
        (method) => {
          expect(
            screen.getByRole("button", {
              name: new RegExp(method, "i"),
            }),
          ).toBeDisabled();
        },
      );
    });

    it("should disable heading level selection", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByLabelText("Split at heading level"),
      ).toBeDisabled();
    });

    it("should disable character limit input", () => {
      renderComponent({
        disabled: true,
        settings: createSettings({ splitMethod: "characters" }),
      });

      expect(
        screen.getByLabelText("Maximum characters per file"),
      ).toBeDisabled();
    });

    it("should disable word limit input", () => {
      renderComponent({
        disabled: true,
        settings: createSettings({ splitMethod: "words" }),
      });

      expect(screen.getByLabelText("Maximum words per file")).toBeDisabled();
    });

    it("should disable line limit input", () => {
      renderComponent({
        disabled: true,
        settings: createSettings({ splitMethod: "lines" }),
      });

      expect(screen.getByLabelText("Maximum lines per file")).toBeDisabled();
    });

    it("should disable all preservation checkboxes", () => {
      renderComponent({ disabled: true });

      screen.getAllByRole("checkbox").forEach((checkbox) => {
        expect(checkbox).toBeDisabled();
      });
    });

    it("should disable output filename prefix input", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByLabelText("Output filename prefix"),
      ).toBeDisabled();
    });

    it("should disable reset button", () => {
      renderComponent({
        disabled: true,
        onReset: vi.fn(),
      });

      expect(
        screen.getByRole("button", { name: /Reset defaults/i }),
      ).toBeDisabled();
    });

    it("should not call onChange when a disabled method is clicked", () => {
      const onChange = vi.fn();

      renderComponent({ disabled: true, onChange });

      fireEvent.click(screen.getByRole("button", { name: /By Words/i }));

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should not call onReset when reset button is disabled", () => {
      const onReset = vi.fn();

      renderComponent({ disabled: true, onReset });

      fireEvent.click(
        screen.getByRole("button", { name: /Reset defaults/i }),
      );

      expect(onReset).not.toHaveBeenCalled();
    });
  });
});
