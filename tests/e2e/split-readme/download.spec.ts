
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const SPLIT_PAGE = "/tools/split-readme";

const SAMPLE_MARKDOWN = `# ReadmeKit

A privacy-first README toolkit.

## Features

- Markdown formatting
- README generation

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

Run the application locally.

## License

MIT
`;

test.describe("Split README - Download", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SPLIT_PAGE);
  });

  async function prepareSplit(page: import("@playwright/test").Page) {
    await page.getByTestId("markdown-input").fill(SAMPLE_MARKDOWN);

    const splitButton = page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    });

    await splitButton.click();

    await expect(page.getByTestId("split-results")).toBeVisible();
  }

  test("should load the Split README page", async ({ page }) => {
    await expect(page).toHaveURL(/\/tools\/split-readme\/?$/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display the Markdown input", async ({ page }) => {
    await expect(page.getByTestId("markdown-input")).toBeVisible();
  });

  test("should display the download controls after splitting", async ({
    page,
  }) => {
    await prepareSplit(page);

    await expect(
      page.getByRole("button", { name: /download/i }).first()
    ).toBeVisible();
  });

  test("should download an individual split Markdown file", async ({
    page,
  }, testInfo) => {
    await prepareSplit(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /download/i }).first().click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    expect(download.suggestedFilename()).toMatch(/\.md$/i);

    const content = await readFile(filePath, "utf-8");

    expect(content.trim().length).toBeGreaterThan(0);
  });

  test("should download a ZIP containing split Markdown files", async ({
    page,
  }, testInfo) => {
    await prepareSplit(page);

    const zipButton = page.getByRole("button", {
      name: /download all|download zip|export zip/i,
    });

    await expect(zipButton).toBeVisible();

    const downloadPromise = page.waitForEvent("download");

    await zipButton.click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    expect(download.suggestedFilename()).toMatch(/\.zip$/i);

    const fileStats = await readFile(filePath);

    expect(fileStats.length).toBeGreaterThan(0);
    expect(fileStats[0]).toBe(0x50);
    expect(fileStats[1]).toBe(0x4b);
  });

  test("should use a Markdown extension for individual downloads", async ({
    page,
  }) => {
    await prepareSplit(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /download/i }).first().click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.md$/i);
  });

  test("should download non-empty split content", async ({
    page,
  }, testInfo) => {
    await prepareSplit(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /download/i }).first().click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content.trim()).not.toBe("");
    expect(content).not.toMatch(/\bundefined\b/);
    expect(content).not.toMatch(/\bnull\b/);
  });

  test("should download multiple split files independently", async ({
    page,
  }) => {
    await prepareSplit(page);

    const downloadButtons = page.getByRole("button", {
      name: /download/i,
    });

    const count = await downloadButtons.count();

    expect(count).toBeGreaterThan(1);

    for (let i = 0; i < count; i++) {
      const downloadPromise = page.waitForEvent("download");

      await downloadButtons.nth(i).click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.md$/i);
    }
  });

  test("should download the latest split result after editing input", async ({
    page,
  }, testInfo) => {
    await prepareSplit(page);

    await page.getByTestId("markdown-input").fill(
      "# Updated Project\n\n## New Features\n\n- Updated functionality"
    );

    await page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    }).click();

    await expect(page.getByTestId("split-results")).toBeVisible();

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", { name: /download/i }).first().click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain("Updated Project");
  });

  test("should prevent downloading when there are no split results", async ({
    page,
  }) => {
    const downloadButtons = page.getByRole("button", {
      name: /download/i,
    });

    await expect(downloadButtons).toHaveCount(0);
  });

  test("should allow downloading split results repeatedly", async ({ page }) => {
    await prepareSplit(page);

    for (let i = 0; i < 2; i++) {
      const downloadPromise = page.waitForEvent("download");

      await page.getByRole("button", { name: /download/i }).first().click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.md$/i);
    }
  });
});
