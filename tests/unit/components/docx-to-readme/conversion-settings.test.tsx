
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ConversionSettings from "../../../../src/features/docs-to-readme/components/conversion-settings";

const defaultSettings = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx" as const,
  imageHandling: "keep" as const,
  listStyle: "preserve" as const,
};

describe("ConversionSettings", () => {
  it("renders the settings panel", () => {
    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByText("Conversion Settings")).toBeInTheDocument();
    expect(screen.getByText("Content Options")).toBeInTheDocument();
    expect(screen.getByText("Markdown Formatting")).toBeInTheDocument();
  });

  it("renders all content options", () => {
    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByText("Preserve formatting")).toBeInTheDocument();
    expect(screen.getByText("Include images")).toBeInTheDocument();
    expect(screen.getByText("Convert tables")).toBeInTheDocument();
    expect(screen.getByText("Preserve hyperlinks")).toBeInTheDocument();
    expect(screen.getByText("Preserve lists")).toBeInTheDocument();
  });

  it("renders all formatting dropdowns", () => {
    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Heading Style")).toBeInTheDocument();
    expect(screen.getByLabelText("Image Handling")).toBeInTheDocument();
    expect(screen.getByLabelText("List Formatting")).toBeInTheDocument();
  });

  it("reflects the provided checkbox values", () => {
    render(
      <ConversionSettings
        settings={{ ...defaultSettings, includeImages: false }}
        onChange={vi.fn()}
      />
    );

    const checkbox = screen.getByRole("checkbox", {
      name: /include images/i,
    });

    expect(checkbox).not.toBeChecked();
  });

  it("calls onChange when a content option changes", () => {
    const onChange = vi.fn();

    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={onChange}
      />
    );

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /preserve formatting/i,
      })
    );

    expect(onChange).toHaveBeenCalledWith({
      ...defaultSettings,
      preserveFormatting: false,
    });
  });

  it("updates heading style", () => {
    const onChange = vi.fn();

    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByLabelText("Heading Style"), {
      target: { value: "setext" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...defaultSettings,
      headingStyle: "setext",
    });
  });

  it("updates image handling", () => {
    const onChange = vi.fn();

    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByLabelText("Image Handling"), {
      target: { value: "placeholder" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...defaultSettings,
      imageHandling: "placeholder",
    });
  });

  it("updates list style", () => {
    const onChange = vi.fn();

    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByLabelText("List Formatting"), {
      target: { value: "normalize" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...defaultSettings,
      listStyle: "normalize",
    });
  });

  it("disables all controls when disabled is true", () => {
    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
        disabled
      />
    );

    screen.getAllByRole("checkbox").forEach((checkbox) => {
      expect(checkbox).toBeDisabled();
    });

    screen.getAllByRole("combobox").forEach((select) => {
      expect(select).toBeDisabled();
    });
  });

  it("disables image handling when images are excluded", () => {
    render(
      <ConversionSettings
        settings={{ ...defaultSettings, includeImages: false }}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Image Handling")).toBeDisabled();
  });

  it("disables list formatting when lists are not preserved", () => {
    render(
      <ConversionSettings
        settings={{ ...defaultSettings, preserveLists: false }}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText("List Formatting")).toBeDisabled();
  });

  it("applies the provided className", () => {
    const { container } = render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
        className="custom-settings"
      />
    );

    expect(container.querySelector(".custom-settings")).toBeInTheDocument();
  });

  it("shows the local browser privacy message", () => {
    render(
      <ConversionSettings
        settings={defaultSettings}
        onChange={vi.fn()}
      />
    );

    expect(
      screen.getByText(/all conversion settings are applied locally/i)
    ).toBeInTheDocument();
  });
});
