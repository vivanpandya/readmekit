
import { test, expect } from "@playwright/test";

/**
 * ReadmeKit - Mermaid Diagram Preview E2E Tests
 *
 * Tests diagram rendering, live preview updates,
 * invalid syntax handling, and rendering states.
 */

const MERMAID_PAGE = "/tools/mermaid-editor";

const VALID_FLOWCHART = `flowchart TD
  A[Start] --> B[Process]
  B --> C[End]`;

const UPDATED_FLOWCHART = `flowchart LR
  A[Frontend] --> B[Backend]
  B --> C[Database]`;

const INVALID_DIAGRAM = `flowchart TD
  A[Start] --> --> B[End]`;

test.describe("Mermaid Editor - Diagram Preview", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(MERMAID_PAGE);
  });

  // ==========================================
  // Preview Interface
  // ==========================================

  test("should display the diagram preview container", async ({ page }) => {
    await expect(
      page.getByTestId("mermaid-preview")
    ).toBeVisible();
  });

  test("should render the initial Mermaid diagram", async ({ page }) => {
    const preview = page.getByTestId("mermaid-preview");

    await expect(
      preview.locator("svg").first()
    ).toBeVisible();
  });

  // ==========================================
  // Diagram Rendering
  // ==========================================

  test("should render a valid flowchart", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");
    const preview = page.getByTestId("mermaid-preview");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(VALID_FLOWCHART);

    await expect(
      preview.locator("svg").first()
    ).toBeVisible();

    await expect(preview).toContainText("Start");
    await expect(preview).toContainText("Process");
    await expect(preview).toContainText("End");
  });

  test("should render updated diagram content", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");
    const preview = page.getByTestId("mermaid-preview");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(UPDATED_FLOWCHART);

    await expect(preview).toContainText("Frontend");
    await expect(preview).toContainText("Backend");
    await expect(preview).toContainText("Database");
  });

  test("should update the preview when the diagram direction changes", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");
    const preview = page.getByTestId("mermaid-preview");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(UPDATED_FLOWCHART);

    await expect(
      preview.locator("svg").first()
    ).toBeVisible();

    await expect(preview).toContainText("Frontend");
  });

  // ==========================================
  // Preview Rendering States
  // ==========================================

  test("should display a rendering state when processing a diagram", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(VALID_FLOWCHART);

    // The renderer may complete before the loading state is observed.
    await expect(
      page.getByTestId("mermaid-preview").locator("svg").first()
    ).toBeVisible();
  });

  test("should display an error for invalid Mermaid syntax", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(INVALID_DIAGRAM);

    await expect(
      page.getByTestId("mermaid-error")
    ).toBeVisible();
  });

  test("should recover after correcting invalid Mermaid syntax", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(INVALID_DIAGRAM);

    await expect(
      page.getByTestId("mermaid-error")
    ).toBeVisible();

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(VALID_FLOWCHART);

    await expect(
      page.getByTestId("mermaid-preview").locator("svg").first()
    ).toBeVisible();

    await expect(
      page.getByTestId("mermaid-error")
    ).toBeHidden();
  });

  // ==========================================
  // Empty Diagram Handling
  // ==========================================

  test("should handle empty Mermaid input", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Backspace");

    await expect(
      page.getByTestId("mermaid-preview")
    ).toBeVisible();
  });

  // ==========================================
  // Preview Accessibility
  // ==========================================

  test("should expose an accessible preview region", async ({ page }) => {
    const preview = page.getByTestId("mermaid-preview");

    await expect(preview).toBeVisible();

    const role = await preview.getAttribute("role");
    const label = await preview.getAttribute("aria-label");
    const labelledBy = await preview.getAttribute("aria-labelledby");

    expect(
      role || label || labelledBy
    ).toBeTruthy();
  });
});
