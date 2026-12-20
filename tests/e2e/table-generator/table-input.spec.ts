
import { test, expect } from "@playwright/test";

const TABLE_PAGE = "/tools/table-generator";

test.describe("Table Generator - Input", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TABLE_PAGE);
  });

  test("should load the Table Generator page", async ({ page }) => {
    await expect(page).toHaveURL(/\/tools\/table-generator\/?$/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display the table editor", async ({ page }) => {
    await expect(page.getByTestId("table-editor")).toBeVisible();
  });

  test("should display table cell inputs", async ({ page }) => {
    const cells = page.getByTestId("table-cell-input");

    await expect(cells.first()).toBeVisible();
    expect(await cells.count()).toBeGreaterThan(0);
  });

  test("should allow entering text into a table cell", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("ReadmeKit");

    await expect(cell).toHaveValue("ReadmeKit");
  });

  test("should update the table preview when cell content changes", async ({
    page,
  }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("ReadmeKit");

    await expect(page.getByTestId("table-preview")).toContainText(
      "ReadmeKit"
    );
  });

  test("should update Markdown output when cell content changes", async ({
    page,
  }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("ReadmeKit");

    await expect(page.getByTestId("markdown-output")).toContainText(
      "ReadmeKit"
    );
  });

  test("should allow editing existing cell content", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("Original Value");
    await cell.fill("Updated Value");

    await expect(cell).toHaveValue("Updated Value");

    await expect(page.getByTestId("markdown-output")).toContainText(
      "Updated Value"
    );
  });

  test("should allow clearing a table cell", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("Temporary Value");
    await cell.clear();

    await expect(cell).toHaveValue("");
  });

  test("should support spaces in cell content", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("Privacy First Markdown Toolkit");

    await expect(cell).toHaveValue(
      "Privacy First Markdown Toolkit"
    );
  });

  test("should support special characters in cell content", async ({
    page,
  }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("C++ & JavaScript / TypeScript");

    await expect(cell).toHaveValue(
      "C++ & JavaScript / TypeScript"
    );
  });

  test("should handle pipe characters in cell content", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("Frontend | Backend");

    await expect(page.getByTestId("markdown-output")).toContainText(
      "Frontend"
    );

    await expect(page.getByTestId("markdown-output")).toContainText(
      "Backend"
    );
  });

  test("should support numeric values in cells", async ({ page }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("2026");

    await expect(cell).toHaveValue("2026");
  });

  test("should support multiline input when the UI allows it", async ({
    page,
  }) => {
    const cell = page.getByTestId("table-cell-input").first();

    const tagName = await cell.evaluate(
      (element) => element.tagName.toLowerCase()
    );

    test.skip(
      tagName !== "textarea",
      "Table cells use single-line inputs in the current UI."
    );

    await cell.fill("First line\nSecond line");

    await expect(cell).toHaveValue("First line\nSecond line");
  });

  test("should add a new table row", async ({ page }) => {
    const rows = page.getByTestId("table-row");
    const initialCount = await rows.count();

    await page.getByRole("button", { name: /add row/i }).click();

    await expect(rows).toHaveCount(initialCount + 1);
  });

  test("should add a new table column", async ({ page }) => {
    const columns = page.getByTestId("table-column");
    const initialCount = await columns.count();

    await page.getByRole("button", { name: /add column/i }).click();

    await expect(columns).toHaveCount(initialCount + 1);
  });

  test("should allow entering content in a newly added row", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /add row/i }).click();

    const cells = page.getByTestId("table-cell-input");
    const lastCell = cells.last();

    await lastCell.fill("New Row Content");

    await expect(lastCell).toHaveValue("New Row Content");
  });

  test("should allow entering content in a newly added column", async ({
    page,
  }) => {
    await page.getByRole("button", { name: /add column/i }).click();

    const cells = page.getByTestId("table-cell-input");
    const lastCell = cells.last();

    await lastCell.fill("New Column Content");

    await expect(lastCell).toHaveValue("New Column Content");
  });

  test("should remove a table row when supported", async ({ page }) => {
    const rows = page.getByTestId("table-row");
    const initialCount = await rows.count();

    const removeButton = page.getByRole("button", {
      name: /remove row|delete row/i,
    }).first();

    test.skip(
      (await removeButton.count()) === 0,
      "Row deletion is not available in the current UI."
    );

    await removeButton.click();

    await expect(rows).toHaveCount(initialCount - 1);
  });

  test("should remove a table column when supported", async ({ page }) => {
    const columns = page.getByTestId("table-column");
    const initialCount = await columns.count();

    const removeButton = page.getByRole("button", {
      name: /remove column|delete column/i,
    }).first();

    test.skip(
      (await removeButton.count()) === 0,
      "Column deletion is not available in the current UI."
    );

    await removeButton.click();

    await expect(columns).toHaveCount(initialCount - 1);
  });

  test("should preserve existing cell data when adding a row", async ({
    page,
  }) => {
    const firstCell = page.getByTestId("table-cell-input").first();

    await firstCell.fill("Existing Data");

    await page.getByRole("button", { name: /add row/i }).click();

    await expect(firstCell).toHaveValue("Existing Data");
  });

  test("should preserve existing cell data when adding a column", async ({
    page,
  }) => {
    const firstCell = page.getByTestId("table-cell-input").first();

    await firstCell.fill("Existing Data");

    await page.getByRole("button", { name: /add column/i }).click();

    await expect(firstCell).toHaveValue("Existing Data");
  });

  test("should not generate undefined or null values in Markdown", async ({
    page,
  }) => {
    const cell = page.getByTestId("table-cell-input").first();

    await cell.fill("ReadmeKit");

    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).not.toMatch(/\bundefined\b/);
    expect(output).not.toMatch(/\bnull\b/);
  });

  test("should provide accessible names for table cell inputs", async ({
    page,
  }) => {
    const cells = page.getByTestId("table-cell-input");
    const count = await cells.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(cells.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });

  test("should support keyboard navigation between table inputs", async ({
    page,
  }) => {
    const cells = page.getByTestId("table-cell-input");

    const firstCell = cells.nth(0);
    await firstCell.focus();

    await expect(firstCell).toBeFocused();

    await page.keyboard.press("Tab");

    await expect(cells.nth(1)).toBeFocused();
  });
});
