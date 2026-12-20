
import { test, expect } from "@playwright/test";

const FORMATTER_PAGE = "/tools/readme-formatter";

test.describe("README Formatter - Export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FORMATTER_PAGE);
  });

  test("should load the README Formatter page", async ({ page }) => {
    await expect(page).toHaveURL(/\/tools\/readme-formatter\/?$/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display the Markdown editor", async ({ page }) => {
    await expect(page.getByTestId("markdown-editor")).toBeVisible();
  });

  test("should display the formatted Markdown output", async ({ page }) => {
    await expect(page.getByTestId("formatted-output")).toBeVisible();
  });

  test("should display the export button", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /export|download/i })
    ).toBeVisible();
  });

  test("should export formatted Markdown as a file", async ({ page }) => {
    await page.getByTestId("markdown-editor").fill(
      "# ReadmeKit\n\nA privacy-first README toolkit."
    );

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.md$/i);
  });

  test("should use README.md as the default export filename", async ({
    page,
  }) => {
    await page.getByTestId("markdown-editor").fill("# ReadmeKit");

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("README.md");
  });

  test("should export non-empty Markdown content", async ({ page }, testInfo) => {
    const markdown = [
      "# ReadmeKit",
      "",
      "A privacy-first README toolkit.",
      "",
      "## Features",
      "",
      "- Markdown formatting",
      "- Local file processing",
    ].join("\n");

    await page.getByTestId("markdown-editor").fill(markdown);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const fs = await import("node:fs/promises");
    const exportedContent = await fs.readFile(filePath, "utf-8");

    expect(exportedContent).toContain("# ReadmeKit");
    expect(exportedContent).toContain("## Features");
    expect(exportedContent).toContain("- Markdown formatting");
  });

  test("should export formatted rather than original Markdown", async ({
    page,
  }, testInfo) => {
    await page.getByTestId("markdown-editor").fill(
      "#    ReadmeKit\n\n\n\nA README toolkit."
    );

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const fs = await import("node:fs/promises");
    const exportedContent = await fs.readFile(filePath, "utf-8");

    expect(exportedContent).toContain("# ReadmeKit");
    expect(exportedContent).not.toMatch(/^#\s{2,}ReadmeKit/m);
  });

  test("should preserve headings and lists in exported Markdown", async ({
    page,
  }, testInfo) => {
    const markdown = [
      "# Project",
      "",
      "## Installation",
      "",
      "1. Install dependencies",
      "2. Run the application",
    ].join("\n");

    await page.getByTestId("markdown-editor").fill(markdown);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const fs = await import("node:fs/promises");
    const exportedContent = await fs.readFile(filePath, "utf-8");

    expect(exportedContent).toContain("# Project");
    expect(exportedContent).toContain("## Installation");
    expect(exportedContent).toContain("1. Install dependencies");
    expect(exportedContent).toContain("2. Run the application");
  });

  test("should not export an empty document", async ({ page }) => {
    await page.getByTestId("markdown-editor").fill("");

    const exportButton = page.getByRole("button", {
      name: /export|download/i,
    });

    await expect(exportButton).toBeDisabled();
  });

  test("should allow exporting multiple times", async ({ page }) => {
    await page.getByTestId("markdown-editor").fill("# ReadmeKit");

    for (let i = 0; i < 2; i++) {
      const downloadPromise = page.waitForEvent("download");

      await page.getByRole("button", { name: /export|download/i }).click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.md$/i);
    }
  });

  test("should export the latest edited content", async ({ page }, testInfo) => {
    const editor = page.getByTestId("markdown-editor");

    await editor.fill("# Old Project");
    await editor.fill("# Updated Project");

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /export|download/i }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const fs = await import("node:fs/promises");
    const exportedContent = await fs.readFile(filePath, "utf-8");

    expect(exportedContent).toContain("# Updated Project");
    expect(exportedContent).not.toContain("# Old Project");
  });
});
