
import { test, expect } from "@playwright/test";

/**
 * ReadmeKit - Mermaid Diagram Editor E2E Tests
 *
 * Tests the diagram editor interface, code editing,
 * keyboard interaction, reset, and input handling.
 */

const MERMAID_PAGE = "/tools/mermaid-editor";

const VALID_MERMAID_CODE = `flowchart TD
    A[Start] --> B[Process]
    B --> C[End]`;

const UPDATED_MERMAID_CODE = `flowchart LR
    A[Frontend] --> B[Backend]
    B --> C[Database]`;

const INVALID_MERMAID_CODE = `this is not valid mermaid syntax`;

test.describe("Mermaid Editor - Diagram Editor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(MERMAID_PAGE);
  });

  // ==========================================
  // Editor Loading
  // ==========================================

  test("should load the Mermaid editor page", async ({ page }) => {
    await expect(page).toHaveURL(
      new RegExp(`${MERMAID_PAGE}$`)
    );

    await expect(page.locator("body")).toBeVisible();
  });

  test("should display the diagram editor heading", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        name: /mermaid|diagram editor/i,
      }).first()
    ).toBeVisible();
  });

  test("should display the Mermaid code editor", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await expect(editor).toBeVisible();
  });

  // ==========================================
  // Editor Content
  // ==========================================

  test("should display initial Mermaid code", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    const initialContent = await editor.innerText();

    expect(initialContent.trim()).not.toBe("");
  });

  test("should allow editing Mermaid code", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(VALID_MERMAID_CODE);

    await expect(editor).toContainText("flowchart TD");
    await expect(editor).toContainText("Start");
    await expect(editor).toContainText("Process");
    await expect(editor).toContainText("End");
  });

  test("should update the editor when new code is entered", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(UPDATED_MERMAID_CODE);

    await expect(editor).toContainText("flowchart LR");
    await expect(editor).toContainText("Frontend");
    await expect(editor).toContainText("Backend");
    await expect(editor).toContainText("Database");
  });

  test("should support multiline Mermaid code", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(VALID_MERMAID_CODE);

    await expect(editor).toContainText("flowchart TD");
    await expect(editor).toContainText("A[Start]");
    await expect(editor).toContainText("B[Process]");
  });

  // ==========================================
  // Keyboard Interaction
  // ==========================================

  test("should allow keyboard focus on the editor", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.focus();

    await expect(editor).toBeFocused();
  });

  test("should support keyboard shortcuts for selecting editor content", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(UPDATED_MERMAID_CODE);

    await expect(editor).toContainText("Frontend");
  });

  test("should allow entering and removing text", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText("flowchart TD");

    await expect(editor).toContainText("flowchart TD");

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Backspace");

    await expect(editor).not.toContainText("flowchart TD");
  });

  // ==========================================
  // Editor Actions
  // ==========================================

  test("should provide a reset editor action", async ({ page }) => {
    const resetButton = page.getByRole("button", {
      name: /reset/i,
    });

    await expect(resetButton).toBeVisible();
    await expect(resetButton).toBeEnabled();
  });

  test("should restore the default Mermaid code after reset", async ({
    page,
  }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(UPDATED_MERMAID_CODE);

    await expect(editor).toContainText("Frontend");

    await page.getByRole("button", {
      name: /reset/i,
    }).click();

    await expect(editor).not.toContainText("Frontend");
    await expect(editor.innerText()).not.toBe("");
  });

  test("should provide a copy code action", async ({ page }) => {
    const copyButton = page.getByRole("button", {
      name: /copy/i,
    });

    await expect(copyButton).toBeVisible();
    await expect(copyButton).toBeEnabled();
  });

  // ==========================================
  // Input Handling
  // ==========================================

  test("should allow entering invalid Mermaid syntax", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(INVALID_MERMAID_CODE);

    await expect(editor).toContainText(INVALID_MERMAID_CODE);
  });

  test("should allow clearing the editor content", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    await editor.click();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Backspace");

    await expect(editor).toBeVisible();
  });

  // ==========================================
  // Editor Accessibility
  // ==========================================

  test("should expose an accessible editor name", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");

    const accessibleName = await editor.getAttribute("aria-label");
    const labelledBy = await editor.getAttribute("aria-labelledby");

    expect(
      accessibleName?.trim() || labelledBy?.trim()
    ).toBeTruthy();
  });
});
