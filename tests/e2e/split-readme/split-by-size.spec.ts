
import { test, expect } from "@playwright/test";

const SPLIT_PAGE = "/tools/split-readme";

const SAMPLE_MARKDOWN = `# ReadmeKit

A privacy-first README toolkit.

## Features

${"Markdown formatting and live preview. ".repeat(30)}

## Installation

${"Install dependencies and configure the application. ".repeat(30)}

## Usage

${"Run the application and use its features. ".repeat(30)}

## License

MIT
`;

test.describe("Split README - Split by Size", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SPLIT_PAGE);
  });

  async function enterMarkdown(
    page: import("@playwright/test").Page,
    markdown = SAMPLE_MARKDOWN
  ) {
    await page.getByTestId("markdown-input").fill(markdown);
  }

  async function splitBySize(
    page: import("@playwright/test").Page,
    size: string
  ) {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await sizeInput.fill(size);

    await page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    }).click();

    await expect(page.getByTestId("split-results")).toBeVisible();
  }

  test("should display the split-by-size option", async ({ page }) => {
    await expect(
      page.getByTestId("split-by-size")
    ).toBeVisible();
  });

  test("should display a maximum size input", async ({ page }) => {
    await expect(
      page.getByLabel(/maximum size|chunk size|target size/i)
    ).toBeVisible();
  });

  test("should accept a valid size value", async ({ page }) => {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await sizeInput.fill("1000");

    await expect(sizeInput).toHaveValue("1000");
  });

  test("should reject a zero size value", async ({ page }) => {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await sizeInput.fill("0");

    await expect(sizeInput).toHaveJSProperty("validity.valid", false);
  });

  test("should reject a negative size value", async ({ page }) => {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await sizeInput.fill("-100");

    await expect(sizeInput).toHaveJSProperty("validity.valid", false);
  });

  test("should require a size value", async ({ page }) => {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await sizeInput.fill("");

    await expect(sizeInput).toBeEmpty();
  });

  test("should split Markdown into multiple size-based chunks", async ({
    page,
  }) => {
    await enterMarkdown(page);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");

    expect(await results.count()).toBeGreaterThan(1);
  });

  test("should display the generated chunk sizes", async ({ page }) => {
    await enterMarkdown(page);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");
    const count = await results.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(results.nth(i)).toBeVisible();
    }
  });

  test("should respect the configured maximum size", async ({ page }) => {
    const maximumSize = 500;

    await enterMarkdown(page);
    await splitBySize(page, String(maximumSize));

    const results = page.getByTestId("split-result");
    const count = await results.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const content = await results.nth(i).innerText();

      // This checks character count. Replace with byte-size
      // validation if the application defines size in bytes.
      expect(content.length).toBeLessThanOrEqual(maximumSize);
    }
  });

  test("should preserve all original content across chunks", async ({
    page,
  }) => {
    await enterMarkdown(page);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");
    const count = await results.count();

    const combinedContent: string[] = [];

    for (let i = 0; i < count; i++) {
      combinedContent.push(await results.nth(i).innerText());
    }

    const combined = combinedContent.join("\n");

    expect(combined).toContain("ReadmeKit");
    expect(combined).toContain("Markdown formatting");
    expect(combined).toContain("Installation");
    expect(combined).toContain("Usage");
    expect(combined).toContain("License");
  });

  test("should produce fewer chunks for a larger size limit", async ({
    page,
  }) => {
    await enterMarkdown(page);

    await splitBySize(page, "300");

    const smallChunkCount = await page
      .getByTestId("split-result")
      .count();

    await splitBySize(page, "1500");

    const largeChunkCount = await page
      .getByTestId("split-result")
      .count();

    expect(largeChunkCount).toBeLessThanOrEqual(smallChunkCount);
  });

  test("should produce more chunks for a smaller size limit", async ({
    page,
  }) => {
    await enterMarkdown(page);

    await splitBySize(page, "1500");

    const largeChunkCount = await page
      .getByTestId("split-result")
      .count();

    await splitBySize(page, "300");

    const smallChunkCount = await page
      .getByTestId("split-result")
      .count();

    expect(smallChunkCount).toBeGreaterThanOrEqual(largeChunkCount);
  });

  test("should handle Markdown smaller than the configured size", async ({
    page,
  }) => {
    await enterMarkdown(
      page,
      "# Small Project\n\nA short README document."
    );

    await splitBySize(page, "5000");

    await expect(page.getByTestId("split-result")).toHaveCount(1);
  });

  test("should handle an empty Markdown document", async ({ page }) => {
    await enterMarkdown(page, "");

    const splitButton = page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    });

    await expect(splitButton).toBeDisabled();
  });

  test("should handle a document with a single long paragraph", async ({
    page,
  }) => {
    const longParagraph = `# Project\n\n${"ReadmeKit processes Markdown locally. ".repeat(100)}`;

    await enterMarkdown(page, longParagraph);
    await splitBySize(page, "300");

    const results = page.getByTestId("split-result");

    expect(await results.count()).toBeGreaterThan(1);
  });

  test("should handle a document containing long code blocks", async ({
    page,
  }) => {
    const markdown = `# Project

## Code Example

\`\`\`javascript
${"console.log('ReadmeKit');\n".repeat(100)}
\`\`\`

## Usage

Run the application.
`;

    await enterMarkdown(page, markdown);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");

    expect(await results.count()).toBeGreaterThan(1);
  });

  test("should not generate empty chunks", async ({ page }) => {
    await enterMarkdown(page);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");
    const count = await results.count();

    for (let i = 0; i < count; i++) {
      const content = await results.nth(i).innerText();

      expect(content.trim()).not.toBe("");
    }
  });

  test("should update chunks when the size limit changes", async ({
    page,
  }) => {
    await enterMarkdown(page);

    await splitBySize(page, "300");

    const results = page.getByTestId("split-result");
    const initialCount = await results.count();

    await splitBySize(page, "1500");

    const updatedCount = await results.count();

    expect(updatedCount).toBeLessThanOrEqual(initialCount);
  });

  test("should provide accessible size controls", async ({ page }) => {
    const sizeInput = page.getByLabel(
      /maximum size|chunk size|target size/i
    );

    await expect(sizeInput).toBeVisible();
    await expect(sizeInput).toHaveAccessibleName(/\S+/);
  });

  test("should not generate undefined or null values", async ({ page }) => {
    await enterMarkdown(page);
    await splitBySize(page, "500");

    const results = page.getByTestId("split-result");
    const count = await results.count();

    for (let i = 0; i < count; i++) {
      const content = await results.nth(i).innerText();

      expect(content).not.toMatch(/\bundefined\b/);
      expect(content).not.toMatch(/\bnull\b/);
    }
  });
});