
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FormatterSettingsPanel, {
  DEFAULT_FORMATTER_SETTINGS,
  type FormatterSettings,
} from "@/features/readme-formatter/components/formatter-settings";

describe("FormatterSettingsPanel", () => {
  const createSettings = (
    overrides: Partial<FormatterSettings> = {},
  ): FormatterSettings => ({
    ...DEFAULT_FORMATTER_SETTINGS,
    ...overrides,
  });

  const renderComponent = (
    props: Partial<React.ComponentProps<typeof FormatterSettingsPanel>> = {},
  ) => {
    const onChange = props.onChange ?? vi.fn();

    const result = render(
      <FormatterSettingsPanel
        settings={createSettings()}
        onChange={onChange}
        {...props}
      />,
    );

    return { ...result, onChange };
  };

  describe("Rendering", () => {
    it("should render the settings panel", () => {
      renderComponent();

      expect(
        screen.getByRole("region", { name: "" }),
      ).toBeInTheDocument();

      expect(screen.getByText("Formatting Settings")).toBeInTheDocument();
      expect(
        screen.getByText("Customize how your Markdown gets formatted."),
      ).toBeInTheDocument();
    });

    it("should render all settings sections", () => {
      renderComponent();

      expect(screen.getByText("Headings")).toBeInTheDocument();
      expect(screen.getByText("Lists")).toBeInTheDocument();
      expect(screen.getByText("Tables")).toBeInTheDocument();
      expect(screen.getByText("Code Blocks")).toBeInTheDocument();
      expect(screen.getByText("Spacing & Cleanup")).toBeInTheDocument();
    });

    it("should render all seven formatting toggles", () => {
      renderComponent();

      expect(screen.getByRole("checkbox", { name: /Normalize headings/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Normalize lists/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Normalize tables/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Normalize code blocks/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Remove trailing spaces/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Normalize blank lines/i })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: /Ensure final newline/i })).toBeInTheDocument();
    });

    it("should render heading style options", () => {
      renderComponent();

      expect(screen.getByRole("button", { name: /ATX style/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Setext style/i })).toBeInTheDocument();
    });

    it("should render all unordered bullet styles", () => {
      renderComponent();

      expect(screen.getByRole("button", { name: "- Item" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "* Item" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "+ Item" })).toBeInTheDocument();
    });

    it("should render the privacy information", () => {
      renderComponent();

      expect(
        screen.getByText(/Your settings are applied locally in your browser/i),
      ).toBeInTheDocument();

      expect(
        screen.getByText(/No README content is uploaded to a server/i),
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = renderComponent({
        className: "custom-settings-class",
      });

      expect(container.firstChild).toHaveClass("custom-settings-class");
    });
  });

  describe("Default settings", () => {
    it("should export the expected default formatter settings", () => {
      expect(DEFAULT_FORMATTER_SETTINGS).toEqual({
        normalizeHeadings: true,
        normalizeLists: true,
        normalizeTables: true,
        normalizeCodeBlocks: true,
        removeTrailingSpaces: true,
        normalizeBlankLines: true,
        ensureFinalNewline: true,
        headingStyle: "atx",
        bulletStyle: "-",
      });
    });

    it("should display all toggles as checked by default", () => {
      renderComponent();

      const checkboxes = screen.getAllByRole("checkbox");

      expect(checkboxes).toHaveLength(7);

      checkboxes.forEach((checkbox) => {
        expect(checkbox).toBeChecked();
      });
    });
  });

  describe("Toggle settings", () => {
    const toggleCases = [
      {
        label: /Normalize headings/i,
        key: "normalizeHeadings",
      },
      {
        label: /Normalize lists/i,
        key: "normalizeLists",
      },
      {
        label: /Normalize tables/i,
        key: "normalizeTables",
      },
      {
        label: /Normalize code blocks/i,
        key: "normalizeCodeBlocks",
      },
      {
        label: /Remove trailing spaces/i,
        key: "removeTrailingSpaces",
      },
      {
        label: /Normalize blank lines/i,
        key: "normalizeBlankLines",
      },
      {
        label: /Ensure final newline/i,
        key: "ensureFinalNewline",
      },
    ] as const;

    it.each(toggleCases)(
      "should update $key when its checkbox is unchecked",
      ({ label, key }) => {
        const settings = createSettings();
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.click(screen.getByRole("checkbox", { name: label }));

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          [key]: false,
        });
      },
    );

    it.each(toggleCases)(
      "should update $key when its checkbox is checked",
      ({ label, key }) => {
        const settings = createSettings({ [key]: false });
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.click(screen.getByRole("checkbox", { name: label }));

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          [key]: true,
        });
      },
    );

    it("should preserve other settings when one toggle changes", () => {
      const settings = createSettings();
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(
        screen.getByRole("checkbox", { name: /Normalize headings/i }),
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        normalizeHeadings: false,
      });
    });
  });

  describe("Heading style", () => {
    it("should select ATX heading style", () => {
      const settings = createSettings({ headingStyle: "setext" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(screen.getByRole("button", { name: /ATX style/i }));

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        headingStyle: "atx",
      });
    });

    it("should select Setext heading style", () => {
      const settings = createSettings({ headingStyle: "atx" });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(screen.getByRole("button", { name: /Setext style/i }));

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        headingStyle: "setext",
      });
    });

    it("should preserve other settings when heading style changes", () => {
      const settings = createSettings({ normalizeHeadings: false });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(screen.getByRole("button", { name: /Setext style/i }));

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        headingStyle: "setext",
      });
    });
  });

  describe("Bullet style", () => {
    it.each([
      ["- Item", "-"],
      ["* Item", "*"],
      ["+ Item", "+"],
    ] as const)(
      "should select %s bullet style",
      (buttonName, bulletStyle) => {
        const settings = createSettings({ bulletStyle: "-" });
        const onChange = vi.fn();

        renderComponent({ settings, onChange });

        fireEvent.click(screen.getByRole("button", { name: buttonName }));

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          bulletStyle,
        });
      },
    );

    it("should preserve other settings when bullet style changes", () => {
      const settings = createSettings({ normalizeLists: false });
      const onChange = vi.fn();

      renderComponent({ settings, onChange });

      fireEvent.click(screen.getByRole("button", { name: "* Item" }));

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        bulletStyle: "*",
      });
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
    it("should disable all checkboxes when disabled is true", () => {
      renderComponent({ disabled: true });

      screen.getAllByRole("checkbox").forEach((checkbox) => {
        expect(checkbox).toBeDisabled();
      });
    });

    it("should disable heading style buttons", () => {
      renderComponent({ disabled: true });

      expect(
        screen.getByRole("button", { name: /ATX style/i }),
      ).toBeDisabled();

      expect(
        screen.getByRole("button", { name: /Setext style/i }),
      ).toBeDisabled();
    });

    it("should disable all bullet style buttons", () => {
      renderComponent({ disabled: true });

      expect(screen.getByRole("button", { name: "- Item" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "* Item" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "+ Item" })).toBeDisabled();
    });

    it("should disable the reset button when disabled is true", () => {
      renderComponent({
        disabled: true,
        onReset: vi.fn(),
      });

      expect(
        screen.getByRole("button", { name: /Reset defaults/i }),
      ).toBeDisabled();
    });

    it("should not call onChange when a disabled checkbox is clicked", () => {
      const onChange = vi.fn();

      renderComponent({ disabled: true, onChange });

      fireEvent.click(
        screen.getByRole("checkbox", { name: /Normalize headings/i }),
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should not call onReset when the disabled reset button is clicked", () => {
      const onReset = vi.fn();

      renderComponent({ disabled: true, onReset });

      fireEvent.click(
        screen.getByRole("button", { name: /Reset defaults/i }),
      );

      expect(onReset).not.toHaveBeenCalled();
    });
  });
});
