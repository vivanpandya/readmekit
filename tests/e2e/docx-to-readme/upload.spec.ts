
import { test, expect } from "@playwright/test";
import path from "node:path";

/**
 * ReadmeKit - DOCX Upload E2E Tests
 *
 * Tests file selection, validation, size limits,
 * and upload error handling.
 */

const DOCX_PAGE = "/tools/docx-to-readme";

const SAMPLE_DOCX = path.resolve(
  process.cwd(),
  "tests/fixtures/docx/sample.docx"
);

const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

test.describe("DOCX to README - Upload", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DOCX_PAGE);
  });

  // ==========================================
  // Upload Interface
  // ==========================================

  test("should display the DOCX upload interface", async ({ page }) => {
    await expect(
      page.locator('input[type="file"]')
    ).toBeAttached();
  });

  test("should accept DOCX files", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    const acceptedTypes = await fileInput.getAttribute("accept");

    expect(acceptedTypes).toContain(".docx");
  });

  test("should allow selecting a valid DOCX file", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles(SAMPLE_DOCX);

    await expect(page.getByText("sample.docx")).toBeVisible();
  });

  // ==========================================
  // File Type Validation
  // ==========================================

  test("should reject unsupported TXT files", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "document.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("This is a plain text document."),
    });

    await expect(
      page.getByText(/invalid file|unsupported file|only.*docx/i)
    ).toBeVisible();
  });

  test("should reject PDF files", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "document.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 invalid test document"),
    });

    await expect(
      page.getByText(/invalid file|unsupported file|only.*docx/i)
    ).toBeVisible();
  });

  test("should reject files without an extension", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "document",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("Invalid document"),
    });

    await expect(
      page.getByText(/invalid file|unsupported file|only.*docx/i)
    ).toBeVisible();
  });

  // ==========================================
  // File Size Validation
  // ==========================================

  test("should reject files exceeding the maximum size", async ({
    page,
  }) => {
    const fileInput = page.locator('input[type="file"]');

    const oversizedBuffer = Buffer.alloc(
      MAX_FILE_SIZE_BYTES + 1,
      "a"
    );

    await fileInput.setInputFiles({
      name: "large-document.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: oversizedBuffer,
    });

    await expect(
      page.getByText(/file.*too large|maximum.*size|exceeds.*20\s*mb/i)
    ).toBeVisible();
  });

  test("should accept a DOCX file within the size limit", async ({
    page,
  }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles(SAMPLE_DOCX);

    await expect(page.getByText("sample.docx")).toBeVisible();

    await expect(
      page.getByText(/file.*too large|maximum.*size/i)
    ).toHaveCount(0);
  });

  // ==========================================
  // Empty File Validation
  // ==========================================

  test("should reject an empty DOCX file", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "empty.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: Buffer.alloc(0),
    });

    await expect(
      page.getByText(/empty file|file is empty|invalid file/i)
    ).toBeVisible();
  });

  // ==========================================
  // Upload State
  // ==========================================

  test("should allow replacing the selected DOCX file", async ({
    page,
  }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles(SAMPLE_DOCX);

    await expect(page.getByText("sample.docx")).toBeVisible();

    await fileInput.setInputFiles({
      name: "replacement.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: Buffer.from("Replacement test document"),
    });

    await expect(
      page.getByText("replacement.docx")
    ).toBeVisible();
  });

  test("should not enable conversion when no file is selected", async ({
    page,
  }) => {
    const convertButton = page.getByRole("button", {
      name: /convert/i,
    });

    await expect(convertButton).toBeDisabled();
  });

  // ==========================================
  // Upload Error Handling
  // ==========================================

  test("should not retain an invalid file as a valid selection", async ({
    page,
  }) => {
    const fileInput = page.locator('input[type="file"]');

    await fileInput.setInputFiles({
      name: "invalid.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Not a DOCX document"),
    });

    await expect(
      page.getByText(/invalid file|unsupported file|only.*docx/i)
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /convert/i })
    ).toBeDisabled();
  });
});
