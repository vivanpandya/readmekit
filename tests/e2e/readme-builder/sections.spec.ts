
import { test, expect } from "@playwright/test";

const BUILDER_PAGE = "/tools/readme-builder";

const README_SECTIONS = [
  "Features",
  "Installation",
  "Usage",
  "Technologies",
  "Contributing",
  "License",
  "Acknowledgements",
];

test.describe("README Builder - Sections", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BUILDER_PAGE);
  });

  test("should display the README sections panel", async ({ page }) => {
    await expect(page.getByTestId("readme-sections")).toBeVisible();
  });

  test("should display available README sections", async ({ page }) => {
    const sections = page.getByTestId("readme-section");

    await expect(sections.first()).toBeVisible();
    expect(await sections.count()).toBeGreaterThan(0);
  });

  for (const section of README_SECTIONS) {
    test(`should display the ${section} section option`, async ({ page }) => {
      await expect(
        page.getByLabel(new RegExp(`^${section}$`, "i"))
      ).toBeVisible();
    });
  }

  test("should allow selecting a README section", async ({ page }) => {
    const section = page.getByLabel(/^Features$/i);

    await section.check();

    await expect(section).toBeChecked();
  });

  test("should allow deselecting a README section", async ({ page }) => {
    const section = page.getByLabel(/^Features$/i);

    await section.check();
    await section.uncheck();

    await expect(section).not.toBeChecked();
  });

  test("should include selected sections in generated Markdown", async ({
    page,
  }) => {
    const features = page.getByLabel(/^Features$/i);
    const output = page.getByTestId("markdown-output");

    await features.check();

    await expect(output).toContainText("Features");
  });

  test("should remove deselected sections from generated Markdown", async ({
    page,
  }) => {
    const features = page.getByLabel(/^Features$/i);
    const output = page.getByTestId("markdown-output");

    await features.check();
    await expect(output).toContainText("Features");

    await features.uncheck();
    await expect(output).not.toContainText(/^## Features$/m);
  });

  test("should update Markdown when section selection changes", async ({
    page,
  }) => {
    const installation = page.getByLabel(/^Installation$/i);
    const output = page.getByTestId("markdown-output");

    await installation.check();
    await expect(output).toContainText("Installation");

    await installation.uncheck();
    await expect(output).not.toContainText(/^## Installation$/m);
  });

  test("should allow selecting multiple sections", async ({ page }) => {
    const features = page.getByLabel(/^Features$/i);
    const installation = page.getByLabel(/^Installation$/i);
    const usage = page.getByLabel(/^Usage$/i);

    await features.check();
    await installation.check();
    await usage.check();

    await expect(features).toBeChecked();
    await expect(installation).toBeChecked();
    await expect(usage).toBeChecked();
  });

  test("should generate selected sections in the preview", async ({
    page,
  }) => {
    await page.getByLabel(/^Features$/i).check();
    await page.getByLabel(/^Installation$/i).check();

    const preview = page.getByTestId("markdown-preview");

    await expect(preview).toContainText("Features");
    await expect(preview).toContainText("Installation");
  });

  test("should preserve other selected sections when one section is deselected", async ({
    page,
  }) => {
    const features = page.getByLabel(/^Features$/i);
    const usage = page.getByLabel(/^Usage$/i);
    const output = page.getByTestId("markdown-output");

    await features.check();
    await usage.check();

    await features.uncheck();

    await expect(output).not.toContainText(/^## Features$/m);
    await expect(output).toContainText("Usage");
  });

  test("should not generate duplicate section headings", async ({ page }) => {
    await page.getByLabel(/^Features$/i).check();

    const output = await page.getByTestId("markdown-output").innerText();
    const matches = output.match(/^## Features$/gm) ?? [];

    expect(matches).toHaveLength(1);
  });

  test("should maintain section order in generated Markdown", async ({
    page,
  }) => {
    await page.getByLabel(/^Features$/i).check();
    await page.getByLabel(/^Installation$/i).check();
    await page.getByLabel(/^Usage$/i).check();

    const output = await page.getByTestId("markdown-output").innerText();

    const featuresIndex = output.indexOf("## Features");
    const installationIndex = output.indexOf("## Installation");
    const usageIndex = output.indexOf("## Usage");

    expect(featuresIndex).toBeGreaterThanOrEqual(0);
    expect(installationIndex).toBeGreaterThan(featuresIndex);
    expect(usageIndex).toBeGreaterThan(installationIndex);
  });

  test("should provide accessible section controls", async ({ page }) => {
    for (const section of README_SECTIONS) {
      const control = page.getByLabel(
        new RegExp(`^${section}$`, "i")
      );

      await expect(control).toBeVisible();
      await expect(control).toHaveAttribute("type", "checkbox");
    }
  });

  test("should support keyboard selection of sections", async ({ page }) => {
    const features = page.getByLabel(/^Features$/i);

    await features.focus();
    await expect(features).toBeFocused();

    await page.keyboard.press("Space");

    await expect(features).toBeChecked();
  });
});
