
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import ConversionSettings from "@/features/docx-to-readme/components/conversion-settings";

import type { ConversionSettings as ConversionSettingsType } from "@/features/docx-to-readme/components/conversion-settings";

const createSettings = (
  overrides: Partial<ConversionSettingsType> = {}
): ConversionSettingsType => ({
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx",
  imageHandling: "keep",
  listStyle: "preserve",
  ...overrides,
});

describe("ConversionSettings", () => {
  describe("Rendering", () => {
    it("should render the Conversion Settings section", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByRole("region", {
          name: "Conversion Settings",
        })
      ).toBeInTheDocument();
    });

    it("should render the description", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByText(
          "Customize how your DOCX file is converted."
        )
      ).toBeInTheDocument();
    });

    it("should render the Content Options heading", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByText("Content Options")
      ).toBeInTheDocument();
    });

    it("should render the Markdown Formatting heading", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByText("Markdown Formatting")
      ).toBeInTheDocument();
    });

    it("should render all five checkbox options", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Preserve formatting")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Include images")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Convert tables")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Preserve hyperlinks")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Preserve lists")
      ).toBeInTheDocument();
    });

    it("should render all three formatting dropdowns", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Heading Style")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Image Handling")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("List Formatting")
      ).toBeInTheDocument();
    });

    it("should render the privacy message", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByText(/Privacy first:/)
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "All conversion settings are applied locally in your browser."
        )
      ).toBeInTheDocument();
    });

    it("should apply a custom className", () => {
      const { container } = render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
          className="custom-settings"
        />
      );

      expect(container.firstChild).toHaveClass(
        "custom-settings"
      );
    });
  });

  describe("Checkbox states", () => {
    it("should reflect the supplied checkbox settings", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            preserveFormatting: false,
            includeImages: true,
            convertTables: false,
            preserveLinks: true,
            preserveLists: false,
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Preserve formatting")
      ).not.toBeChecked();

      expect(
        screen.getByLabelText("Include images")
      ).toBeChecked();

      expect(
        screen.getByLabelText("Convert tables")
      ).not.toBeChecked();

      expect(
        screen.getByLabelText("Preserve hyperlinks")
      ).toBeChecked();

      expect(
        screen.getByLabelText("Preserve lists")
      ).not.toBeChecked();
    });
  });

  describe("Checkbox interactions", () => {
    it.each([
      ["Preserve formatting", "preserveFormatting"],
      ["Include images", "includeImages"],
      ["Convert tables", "convertTables"],
      ["Preserve hyperlinks", "preserveLinks"],
      ["Preserve lists", "preserveLists"],
    ] as const)(
      "should update %s when toggled",
      (label, key) => {
        const settings = createSettings();
        const onChange = vi.fn();

        render(
          <ConversionSettings
            settings={settings}
            onChange={onChange}
          />
        );

        fireEvent.click(screen.getByLabelText(label));

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          [key]: false,
        });
      }
    );

    it("should pass the updated settings without mutating the original object", () => {
      const settings = createSettings();
      const originalSettings = { ...settings };
      const onChange = vi.fn();

      render(
        <ConversionSettings
          settings={settings}
          onChange={onChange}
        />
      );

      fireEvent.click(
        screen.getByLabelText("Include images")
      );

      expect(settings).toEqual(originalSettings);
      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        includeImages: false,
      });
    });
  });

  describe("Heading Style", () => {
    it("should display ATX as the selected heading style", () => {
      render(
        <ConversionSettings
          settings={createSettings({ headingStyle: "atx" })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Heading Style")
      ).toHaveValue("atx");
    });

    it("should display Setext as the selected heading style", () => {
      render(
        <ConversionSettings
          settings={createSettings({ headingStyle: "setext" })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Heading Style")
      ).toHaveValue("setext");
    });

    it("should update heading style to Setext", () => {
      const settings = createSettings();
      const onChange = vi.fn();

      render(
        <ConversionSettings
          settings={settings}
          onChange={onChange}
        />
      );

      fireEvent.change(
        screen.getByLabelText("Heading Style"),
        { target: { value: "setext" } }
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        headingStyle: "setext",
      });
    });

    it("should update heading style to ATX", () => {
      const settings = createSettings({
        headingStyle: "setext",
      });
      const onChange = vi.fn();

      render(
        <ConversionSettings
          settings={settings}
          onChange={onChange}
        />
      );

      fireEvent.change(
        screen.getByLabelText("Heading Style"),
        { target: { value: "atx" } }
      );

      expect(onChange).toHaveBeenCalledWith({
        ...settings,
        headingStyle: "atx",
      });
    });
  });

  describe("Image Handling", () => {
    it("should display the selected image handling option", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            imageHandling: "placeholder",
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Image Handling")
      ).toHaveValue("placeholder");
    });


    it.each(["keep", "placeholder", "remove"] as const)(
      "should update image handling to %s",
      (value) => {
        const settings = createSettings();
        const onChange = vi.fn();

        render(
          <ConversionSettings
            settings={settings}
            onChange={onChange}
          />
        );

        fireEvent.change(
          screen.getByLabelText("Image Handling"),
          { target: { value } }
        );

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          imageHandling: value,
        });
      }
    );


    it("should disable image handling when images are excluded", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            includeImages: false,
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Image Handling")
      ).toBeDisabled();
    });

    it("should enable image handling when images are included", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            includeImages: true,
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("Image Handling")
      ).toBeEnabled();
    });
  });

  describe("List Formatting", () => {
    it("should display Preserve as the selected list style", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            listStyle: "preserve",
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("List Formatting")
      ).toHaveValue("preserve");
    });

    it("should display Normalize as the selected list style", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            listStyle: "normalize",
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("List Formatting")
      ).toHaveValue("normalize");
    });

    it.each(["preserve", "normalize"] as const)(
      "should update list style to %s",
      (value) => {
        const settings = createSettings();
        const onChange = vi.fn();

        render(
          <ConversionSettings
            settings={settings}
            onChange={onChange}
          />
        );

        fireEvent.change(
          screen.getByLabelText("List Formatting"),
          { target: { value } }
        );

        expect(onChange).toHaveBeenCalledWith({
          ...settings,
          listStyle: value,
        });
      }
    );

    it("should disable list formatting when lists are not preserved", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            preserveLists: false,
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("List Formatting")
      ).toBeDisabled();
    });

    it("should enable list formatting when lists are preserved", () => {
      render(
        <ConversionSettings
          settings={createSettings({
            preserveLists: true,
          })}
          onChange={vi.fn()}
        />
      );

      expect(
        screen.getByLabelText("List Formatting")
      ).toBeEnabled();
    });
  });

  describe("Disabled state", () => {
    it("should disable all five checkboxes when disabled is true", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
          disabled
        />
      );

      const checkboxLabels = [
        "Preserve formatting",
        "Include images",
        "Convert tables",
        "Preserve hyperlinks",
        "Preserve lists",
      ];

      checkboxLabels.forEach((label) => {
        expect(
          screen.getByLabelText(label)
        ).toBeDisabled();
      });
    });

    it("should disable all three dropdowns when disabled is true", () => {
      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
          disabled
        />
      );

      expect(
        screen.getByLabelText("Heading Style")
      ).toBeDisabled();

      expect(
        screen.getByLabelText("Image Handling")
      ).toBeDisabled();

      expect(
        screen.getByLabelText("List Formatting")
      ).toBeDisabled();
    });

    it("should not call onChange when a disabled checkbox is clicked", () => {
      const onChange = vi.fn();

      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={onChange}
          disabled
        />
      );

      fireEvent.click(
        screen.getByLabelText("Include images")
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should not call onChange when a disabled dropdown is changed", () => {
      const onChange = vi.fn();

      render(
        <ConversionSettings
          settings={createSettings()}
          onChange={onChange}
          disabled
        />
      );

      fireEvent.change(
        screen.getByLabelText("Heading Style"),
        { target: { value: "setext" } }
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("should apply disabled styling to the option labels", () => {
      const { container } = render(
        <ConversionSettings
          settings={createSettings()}
          onChange={vi.fn()}
          disabled
        />
      );

      const labels = container.querySelectorAll("label");

      labels.forEach((label) => {
        expect(label).toHaveClass("opacity-50");
        expect(label).toHaveClass("cursor-not-allowed");
      });
    });
  });
});
