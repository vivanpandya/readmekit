
import { test, expect } from "@playwright/test";

const BUILDER_PAGE = "/tools/readme-builder";

test.describe("README Builder - Markdown Generation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BUILDER_PAGE);
  });

  test("should load the README Builder page", async ({ page }) => {
    await expect(page).toHaveURL(/\/tools\/readme-builder\/?$/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display the Markdown output area", async ({ page }) => {
    await expect(page.getByTestId("markdown-output")).toBeVisible();
  });

  test("should generate Markdown from project information", async ({ page }) => {
    await page.getByLabel(/project name/i).fill("ReadmeKit");
    await page.getByLabel(/project description/i).fill(
      "A privacy-first README toolkit."
    );

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("ReadmeKit");
    await expect(output).toContainText(
      "A privacy-first README toolkit."
    );
  });

  test("should generate a Markdown heading for the project name", async ({
    page,
  }) => {
    await page.getByLabel(/project name/i).fill("ReadmeKit");

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("# ReadmeKit");
  });

  test("should generate project description in Markdown", async ({
    page,
  }) => {
    const description = "A browser-based Markdown productivity toolkit.";

    await page.getByLabel(/project description/i).fill(description);

    await expect(page.getByTestId("markdown-output")).toContainText(
      description
    );
  });

  test("should include selected README sections", async ({ page }) => {
    const sections = [
      "Features",
      "Installation",
      "Usage",
      "Technologies",
      "Contributing",
      "License",
    ];

    for (const section of sections) {
      const sectionControl = page.getByLabel(
        new RegExp(section, "i")
      );

      if (await sectionControl.count()) {
        await sectionControl.first().check();
      }
    }

    const output = page.getByTestId("markdown-output");

    for (const section of sections) {
      await expect(output).toContainText(new RegExp(section, "i"));
    }
  });

  test("should update Markdown when project information changes", async ({
    page,
  }) => {
    const projectName = page.getByLabel(/project name/i);
    const output = page.getByTestId("markdown-output");

    await projectName.fill("Project Alpha");
    await expect(output).toContainText("Project Alpha");

    await projectName.fill("Project Beta");
    await expect(output).toContainText("Project Beta");
    await expect(output).not.toContainText("Project Alpha");
  });

  test("should preserve multiline content in generated Markdown", async ({
    page,
  }) => {
    const description =
      "First line of description.\nSecond line of description.";

    await page.getByLabel(/project description/i).fill(description);

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("First line of description.");
    await expect(output).toContainText("Second line of description.");
  });

  test("should generate valid Markdown code fences for code examples", async ({
    page,
  }) => {
    const codeInput = page.getByLabel(/installation command|install command/i);

    test.skip(
      (await codeInput.count()) === 0,
      "Installation command input is not available in this UI."
    );

    await codeInput.fill("npm install readmekit");

    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).toContain("```");
    expect(output).toContain("npm install readmekit");
  });

  test("should not generate undefined or null values", async ({ page }) => {
    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).not.toMatch(/\bundefined\b/);
    expect(output).not.toMatch(/\bnull\b/);
  });

  test("should handle empty optional fields", async ({ page }) => {
    await page.getByLabel(/project name/i).fill("");
    await page.getByLabel(/project description/i).fill("");

    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).not.toContain("undefined");
    expect(output).not.toContain("null");
  });

  test("should generate Markdown without HTML document wrappers", async ({
    page,
  }) => {
    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).not.toMatch(/<!doctype html>/i);
    expect(output).not.toMatch(/<html[\s>]/i);
    expect(output).not.toMatch(/<\/html>/i);
  });

  test("should provide a Markdown preview", async ({ page }) => {
    await expect(page.getByTestId("markdown-preview")).toBeVisible();
  });

  test("should update the preview when generated Markdown changes", async ({
    page,
  }) => {
    await page.getByLabel(/project name/i).fill("Preview Test Project");

    await expect(page.getByTestId("markdown-preview")).toContainText(
      "Preview Test Project"
    );
  });

  test("should generate Markdown with consistent heading structure", async ({
    page,
  }) => {
    await page.getByLabel(/project name/i).fill("ReadmeKit");

    const output = await page.getByTestId("markdown-output").innerText();
    const headings = output.match(/^#{1,6}\s+.+$/gm) ?? [];

    expect(headings.length).toBeGreaterThan(0);
    expect(headings[0]).toMatch(/^#\s+/);
  });

  test("should not generate duplicate top-level project headings", async ({
    page,
  }) => {
    await page.getByLabel(/project name/i).fill("ReadmeKit");

    const output = await page.getByTestId("markdown-output").innerText();
    const topLevelHeadings = output.match(/^#\s+.+$/gm) ?? [];

    expect(topLevelHeadings).toHaveLength(1);
  });
});
