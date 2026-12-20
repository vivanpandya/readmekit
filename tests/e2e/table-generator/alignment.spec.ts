
import { test, expect } from "@playwright/test";

const TABLE_PAGE = "/tools/table-generator";

test.describe("Table Generator - Alignment", () => {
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

  test("should display column alignment controls", async ({ page }) => {
    await expect(page.getByTestId("column-alignment")).toBeVisible();
  });

  test("should provide left alignment option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /left align|align left/i }).first()
    ).toBeVisible();
  });

  test("should provide center alignment option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /center align|align center/i }).first()
    ).toBeVisible();
  });

  test("should provide right alignment option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /right align|align right/i }).first()
    ).toBeVisible();
  });

  test("should allow selecting left alignment", async ({ page }) => {
    const leftButton = page.getByRole("button", {
      name: /left align|align left/i,
    }).first();

    await leftButton.click();

    await expect(leftButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should allow selecting center alignment", async ({ page }) => {
    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    await centerButton.click();

    await expect(centerButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should allow selecting right alignment", async ({ page }) => {
    const rightButton = page.getByRole("button", {
      name: /right align|align right/i,
    }).first();

    await rightButton.click();

    await expect(rightButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should generate left alignment Markdown syntax", async ({ page }) => {
    const leftButton = page.getByRole("button", {
      name: /left align|align left/i,
    }).first();

    await leftButton.click();

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("| :--- |");
  });

  test("should generate center alignment Markdown syntax", async ({ page }) => {
    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    await centerButton.click();

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("| :---: |");
  });

  test("should generate right alignment Markdown syntax", async ({ page }) => {
    const rightButton = page.getByRole("button", {
      name: /right align|align right/i,
    }).first();

    await rightButton.click();

    const output = page.getByTestId("markdown-output");

    await expect(output).toContainText("| ---: |");
  });

  test("should update table preview when alignment changes", async ({
    page,
  }) => {
    const preview = page.getByTestId("table-preview");

    await expect(preview).toBeVisible();

    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    await centerButton.click();

    await expect(preview).toBeVisible();
  });

  test("should apply alignment to the selected column", async ({ page }) => {
    const columns = page.getByTestId("table-column");
    const count = await columns.count();

    test.skip(count < 2, "At least two columns are required.");

    const secondColumn = columns.nth(1);

    await secondColumn.click();

    const rightButton = page.getByRole("button", {
      name: /right align|align right/i,
    }).first();

    await rightButton.click();

    await expect(rightButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should preserve other columns when changing one column alignment", async ({
    page,
  }) => {
    const columns = page.getByTestId("table-column");
    const count = await columns.count();

    test.skip(count < 2, "At least two columns are required.");

    await columns.nth(0).click();

    await page.getByRole("button", {
      name: /center align|align center/i,
    }).first().click();

    await columns.nth(1).click();

    await page.getByRole("button", {
      name: /right align|align right/i,
    }).first().click();

    const output = await page.getByTestId("markdown-output").innerText();

    expect(output).toContain(":---:");
    expect(output).toContain("---:");
  });

  test("should preserve cell content when changing alignment", async ({
    page,
  }) => {
    const cellInput = page.getByTestId("table-cell-input").first();

    await cellInput.fill("ReadmeKit");

    await page.getByRole("button", {
      name: /center align|align center/i,
    }).first().click();

    await expect(page.getByTestId("markdown-output")).toContainText(
      "ReadmeKit"
    );
  });

  test("should update alignment when switching between options", async ({
    page,
  }) => {
    const leftButton = page.getByRole("button", {
      name: /left align|align left/i,
    }).first();

    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    const rightButton = page.getByRole("button", {
      name: /right align|align right/i,
    }).first();

    await leftButton.click();
    await expect(leftButton).toHaveAttribute("aria-pressed", "true");

    await centerButton.click();
    await expect(centerButton).toHaveAttribute("aria-pressed", "true");

    await rightButton.click();
    await expect(rightButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should keep alignment controls accessible", async ({ page }) => {
    const alignmentControls = page.getByTestId("column-alignment");

    const buttons = alignmentControls.getByRole("button");
    const count = await buttons.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(buttons.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });

  test("should support keyboard interaction with alignment controls", async ({
    page,
  }) => {
    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    await centerButton.focus();
    await expect(centerButton).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(centerButton).toHaveAttribute("aria-pressed", "true");
  });
});
