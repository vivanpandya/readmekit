
import { test, expect } from "@playwright/test";
import path from "node:path";
import { readFile, stat } from "node:fs/promises";

/**
 * ReadmeKit - DOCX to README Download E2E Tests
 *
 * Tests Markdown download functionality after DOCX conversion.
 */

const DOCX_PAGE = "/tools/docx-to-readme";

const SAMPLE_DOCX = path.resolve(
  process.cwd(),
  "tests/fixtures/docx/sample.docx"
);

test.describe("DOCX to README - Download", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DOCX_PAGE);
  });

  /**
   * Upload a DOCX file and complete its conversion.
   */
  async function convertSampleDocument(
    page: import("@playwright/test").Page
  ) {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles(SAMPLE_DOCX);

    await expect(page.getByText("sample.docx")).toBeVisible();

    const convertButton = page.getByRole("button", {
      name: /convert/i,
    });

    await expect(convertButton).toBeEnabled();
    await convertButton.click();

    const output = page.getByTestId("markdown-output");

    await expect(output).toBeVisible();

    await expect
      .poll(async () => {
        const tagName = await output.evaluate((element) =>
          element.tagName.toLowerCase()
        );

        return tagName === "textarea" || tagName === "input"
          ? output.inputValue()
          : output.innerText();
      })
      .not.toBe("");
  }

  // ==========================================
  // Download Availability
  // ==========================================

  test("should display the download button after conversion", async ({
    page,
  }) => {
    await convertSampleDocument(page);

    const downloadButton = page.getByRole("button", {
      name: /download/i,
    });

    await expect(downloadButton).toBeVisible();
    await expect(downloadButton).toBeEnabled();
  });

  // ==========================================
  // Markdown Download
  // ==========================================

  test("should download the converted README file", async ({ page }) => {
    await convertSampleDocument(page);

    const downloadButton = page.getByRole("button", {
      name: /download/i,
    });

    const downloadPromise = page.waitForEvent("download");

    await downloadButton.click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("README.md");

    expect(await download.failure()).toBeNull();
  });

  // ==========================================
  // Downloaded File Validation
  // ==========================================

  test("should download a non-empty Markdown file", async ({
    page,
  }, testInfo) => {
    await convertSampleDocument(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /download/i,
    }).click();

    const download = await downloadPromise;

    const filePath = testInfo.outputPath(
      download.suggestedFilename()
    );

    await download.saveAs(filePath);

    const fileStats = await stat(filePath);

    expect(fileStats.size).toBeGreaterThan(0);

    const fileContent = await readFile(filePath, "utf-8");

    expect(fileContent.trim()).not.toBe("");
  });

  // ==========================================
  // Download Content Validation
  // ==========================================

  test("should download valid Markdown content", async ({
    page,
  }, testInfo) => {
    await convertSampleDocument(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /download/i,
    }).click();

    const download = await downloadPromise;

    const filePath = testInfo.outputPath(
      download.suggestedFilename()
    );

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    // Markdown output should contain meaningful content.
    expect(content.trim()).not.toBe("");

    // Verify that the downloaded content is readable text.
    expect(content).toMatch(/[a-zA-Z0-9]/);
  });

  // ==========================================
  // Repeated Download
  // ==========================================

  test("should allow downloading the README more than once", async ({
    page,
  }) => {
    await convertSampleDocument(page);

    const downloadButton = page.getByRole("button", {
      name: /download/i,
    });

    for (let index = 0; index < 2; index += 1) {
      const downloadPromise = page.waitForEvent("download");

      await downloadButton.click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toBe("README.md");
      expect(await download.failure()).toBeNull();
    }
  });
});
