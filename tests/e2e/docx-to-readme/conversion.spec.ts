
import { test, expect } from "@playwright/test";
import path from "node:path";

/**
 * ReadmeKit - DOCX to README Conversion E2E Tests
 *
 * Tests the complete DOCX-to-Markdown conversion workflow
 * from the user's perspective.
 */

const DOCX_PAGE = "/tools/docx-to-readme";

const SAMPLE_DOCX = path.resolve(
  process.cwd(),
  "tests/fixtures/docx/sample.docx"
);

test.describe("DOCX to README - Conversion", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DOCX_PAGE);
  });

  // ==========================================
  // Page Loading
  // ==========================================

  test("should load the DOCX converter page", async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(`${DOCX_PAGE}$`));

    await expect(page.locator("body")).toBeVisible();
  });

  test("should display the DOCX conversion interface", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        name: /docx.*readme|readme.*docx/i,
      })
    ).toBeVisible();
  });

  // ==========================================
  // File Upload
  // ==========================================

  test("should allow uploading a valid DOCX file", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await expect(fileInput).toBeAttached();

    await fileInput.setInputFiles(SAMPLE_DOCX);

    await expect(page.getByText("sample.docx")).toBeVisible();
  });

  test("should accept the DOCX file extension", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    const acceptedTypes = await fileInput.getAttribute("accept");

    expect(acceptedTypes).toContain(".docx");
  });

  // ==========================================
  // Conversion Workflow
  // ==========================================

  test("should convert an uploaded DOCX file into Markdown", async ({
    page,
  }) => {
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
        const tagName = await output.evaluate(
          (element) => element.tagName.toLowerCase()
        );

        if (tagName === "textarea" || tagName === "input") {
          return output.inputValue();
        }

        return output.innerText();
      })
      .not.toBe("");
  });

  test("should display a successful conversion status", async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles(SAMPLE_DOCX);

    await page.getByRole("button", { name: /convert/i }).click();

    await expect(
      page.getByText(/conversion complete|successfully converted/i)
    ).toBeVisible();
  });

  // ==========================================
  // Conversion Error Handling
  // ==========================================

  test("should not allow conversion without uploading a file", async ({
    page,
  }) => {
    const convertButton = page.getByRole("button", {
      name: /convert/i,
    });

    await expect(convertButton).toBeDisabled();
  });

  test("should display an error for an invalid file", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "invalid.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("This is not a DOCX document."),
    });

    await expect(
      page.getByText(/invalid file|unsupported file|only.*docx/i)
    ).toBeVisible();
  });
});
