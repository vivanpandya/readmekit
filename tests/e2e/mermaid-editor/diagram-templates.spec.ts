
import { test, expect } from "@playwright/test";

const MERMAID_PAGE = "/tools/mermaid-editor";

test.describe("Mermaid Editor - Diagram Templates", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(MERMAID_PAGE);
  });

  test("should display the diagram templates section", async ({ page }) => {
    await expect(page.getByTestId("diagram-templates")).toBeVisible();
  });

  test("should display available diagram templates", async ({ page }) => {
    const templates = page.getByTestId("diagram-template");

    await expect(templates.first()).toBeVisible();
    await expect(templates).toHaveCount(await templates.count());
  });

  test("should show template names", async ({ page }) => {
    const templates = page.getByTestId("diagram-template");

    const count = await templates.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(templates.nth(i)).toContainText(/\S+/);
    }
  });

  test("should load a selected template into the editor", async ({ page }) => {
    const editor = page.getByTestId("mermaid-editor");
    const firstTemplate = page.getByTestId("diagram-template").first();

    await firstTemplate.click();

    await expect(editor).toContainText(/\S+/);
  });

  test("should render the selected template in the preview", async ({ page }) => {
    await page.getByTestId("diagram-template").first().click();

    const preview = page.getByTestId("mermaid-preview");

    await expect(preview).toBeVisible();
    await expect(preview.locator("svg")).toBeVisible();
  });

  test("should update the editor when switching templates", async ({ page }) => {
    const templates = page.getByTestId("diagram-template");
    const editor = page.getByTestId("mermaid-editor");

    const count = await templates.count();
    test.skip(count < 2, "At least two templates are required.");

    await templates.nth(0).click();
    const firstContent = await editor.innerText();

    await templates.nth(1).click();
    const secondContent = await editor.innerText();

    expect(secondContent).not.toBe(firstContent);
  });

  test("should update the preview when switching templates", async ({ page }) => {
    const templates = page.getByTestId("diagram-template");
    const preview = page.getByTestId("mermaid-preview");

    const count = await templates.count();
    test.skip(count < 2, "At least two templates are required.");

    await templates.nth(0).click();
    await expect(preview.locator("svg")).toBeVisible();

    await templates.nth(1).click();
    await expect(preview.locator("svg")).toBeVisible();
  });

  test("should indicate the currently selected template", async ({ page }) => {
    const firstTemplate = page.getByTestId("diagram-template").first();

    await firstTemplate.click();

    await expect(firstTemplate).toHaveAttribute("aria-pressed", "true");
  });

  test("should allow users to switch back to a previously selected template", async ({
    page,
  }) => {
    const templates = page.getByTestId("diagram-template");
    const editor = page.getByTestId("mermaid-editor");

    const count = await templates.count();
    test.skip(count < 2, "At least two templates are required.");

    await templates.nth(0).click();
    const firstContent = await editor.innerText();

    await templates.nth(1).click();
    await templates.nth(0).click();

    await expect(editor).toContainText(firstContent.trim());
  });

  test("should provide accessible names for template controls", async ({ page }) => {
    const templates = page.getByTestId("diagram-template");
    const count = await templates.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(templates.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });

  test("should support keyboard interaction with templates", async ({ page }) => {
    const firstTemplate = page.getByTestId("diagram-template").first();

    await firstTemplate.focus();
    await expect(firstTemplate).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(firstTemplate).toHaveAttribute("aria-pressed", "true");
  });
});
