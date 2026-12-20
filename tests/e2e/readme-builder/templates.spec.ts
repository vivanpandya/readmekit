
import { test, expect } from "@playwright/test";

const BUILDER_PAGE = "/tools/readme-builder";

const TEMPLATE_NAMES = [
  "Basic",
  "Professional",
  "Open Source",
  "Developer",
];

test.describe("README Builder - Templates", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BUILDER_PAGE);
  });

  test("should display the template selection section", async ({ page }) => {
    await expect(page.getByTestId("readme-templates")).toBeVisible();
  });

  test("should display available README templates", async ({ page }) => {
    const templates = page.getByTestId("readme-template");

    await expect(templates.first()).toBeVisible();
    expect(await templates.count()).toBeGreaterThan(0);
  });

  test("should display template names", async ({ page }) => {
    const templates = page.getByTestId("readme-template");
    const count = await templates.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(templates.nth(i)).toContainText(/\S+/);
    }
  });

  for (const templateName of TEMPLATE_NAMES) {
    test(`should provide the ${templateName} template when available`, async ({
      page,
    }) => {
      const template = page.getByTestId("readme-template").filter({
        hasText: new RegExp(`^${templateName}$`, "i"),
      });

      test.skip(
        (await template.count()) === 0,
        `${templateName} template is not configured in this project.`
      );

      await expect(template.first()).toBeVisible();
    });
  }

  test("should allow selecting a README template", async ({ page }) => {
    const firstTemplate = page.getByTestId("readme-template").first();

    await firstTemplate.click();

    await expect(firstTemplate).toHaveAttribute("aria-pressed", "true");
  });

  test("should indicate the currently selected template", async ({ page }) => {
    const templates = page.getByTestId("readme-template");

    await templates.first().click();

    await expect(templates.first()).toHaveAttribute("aria-pressed", "true");
  });

  test("should update generated Markdown after selecting a template", async ({
    page,
  }) => {
    await page.getByTestId("readme-template").first().click();

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText(/\S+/);
  });

  test("should update the preview after selecting a template", async ({
    page,
  }) => {
    await page.getByTestId("readme-template").first().click();

    const preview = page.getByTestId("markdown-preview");

    await expect(preview).toBeVisible();
    await expect(preview).toContainText(/\S+/);
  });

  test("should update generated content when switching templates", async ({
    page,
  }) => {
    const templates = page.getByTestId("readme-template");
    const count = await templates.count();

    test.skip(count < 2, "At least two templates are required.");

    const output = page.getByTestId("markdown-output");

    await templates.nth(0).click();
    const firstOutput = await output.innerText();

    await templates.nth(1).click();
    const secondOutput = await output.innerText();

    expect(secondOutput.trim()).not.toBe("");
    expect(secondOutput).not.toBe(firstOutput);
  });

  test("should preserve project information when switching templates", async ({
    page,
  }) => {
    const projectName = page.getByLabel(/project name/i);
    const templates = page.getByTestId("readme-template");

    await projectName.fill("ReadmeKit");
    await templates.first().click();

    await expect(page.getByTestId("markdown-output")).toContainText(
      "ReadmeKit"
    );

    const count = await templates.count();
    test.skip(count < 2, "At least two templates are required.");

    await templates.nth(1).click();

    await expect(page.getByTestId("markdown-output")).toContainText(
      "ReadmeKit"
    );
  });

  test("should not generate undefined or null values when changing templates", async ({
    page,
  }) => {
    const templates = page.getByTestId("readme-template");
    const count = await templates.count();

    for (let i = 0; i < count; i++) {
      await templates.nth(i).click();

      const output = await page.getByTestId("markdown-output").innerText();

      expect(output).not.toMatch(/\bundefined\b/);
      expect(output).not.toMatch(/\bnull\b/);
    }
  });

  test("should support keyboard interaction with templates", async ({
    page,
  }) => {
    const firstTemplate = page.getByTestId("readme-template").first();

    await firstTemplate.focus();
    await expect(firstTemplate).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(firstTemplate).toHaveAttribute("aria-pressed", "true");
  });

  test("should provide accessible names for template controls", async ({
    page,
  }) => {
    const templates = page.getByTestId("readme-template");
    const count = await templates.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(templates.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });
});
