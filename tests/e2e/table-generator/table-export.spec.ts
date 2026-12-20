
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const TABLE_PAGE = "/tools/table-generator";

test.describe("Table Generator - Export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TABLE_PAGE);
  });

  async function prepareTable(page: import("@playwright/test").Page) {
    await page.getByTestId("table-cell-input").nth(0).fill("Name");
    await page.getByTestId("table-cell-input").nth(1).fill("Role");
    await page.getByTestId("table-cell-input").nth(2).fill("Vivan");
    await page.getByTestId("table-cell-input").nth(3).fill("Developer");
  }

  test("should load the Table Generator page", async ({ page }) => {
    await expect(page).toHaveURL(/\/tools\/table-generator\/?$/);
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display the export controls", async ({ page }) => {
    await expect(page.getByTestId("table-export")).toBeVisible();
  });

  test("should provide Markdown export option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /export markdown|download markdown/i })
    ).toBeVisible();
  });

  test("should provide CSV export option when supported", async ({ page }) => {
    const csvButton = page.getByRole("button", {
      name: /export csv|download csv/i,
    });

    test.skip(
      (await csvButton.count()) === 0,
      "CSV export is not available in the current UI."
    );

    await expect(csvButton).toBeVisible();
  });

  test("should export the generated table as Markdown", async ({
    page,
  }, testInfo) => {
    await prepareTable(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    expect(download.suggestedFilename()).toMatch(/\.md$/i);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain("| Name | Role |");
    expect(content).toContain("| Vivan | Developer |");
  });

  test("should export the generated table as CSV when supported", async ({
    page,
  }, testInfo) => {
    await prepareTable(page);

    const csvButton = page.getByRole("button", {
      name: /export csv|download csv/i,
    });

    test.skip(
      (await csvButton.count()) === 0,
      "CSV export is not available in the current UI."
    );

    const downloadPromise = page.waitForEvent("download");

    await csvButton.click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain("Name");
    expect(content).toContain("Role");
    expect(content).toContain("Vivan");
    expect(content).toContain("Developer");
  });

  test("should use a valid filename for Markdown export", async ({ page }) => {
    await prepareTable(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^[\w.-]+\.md$/i);
  });

  test("should preserve table headers in exported Markdown", async ({
    page,
  }, testInfo) => {
    await prepareTable(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain("Name");
    expect(content).toContain("Role");
  });

  test("should preserve table alignment in exported Markdown", async ({
    page,
  }, testInfo) => {
    await prepareTable(page);

    const centerButton = page.getByRole("button", {
      name: /center align|align center/i,
    }).first();

    await centerButton.click();

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain(":---:");
  });

  test("should export the latest table data", async ({ page }, testInfo) => {
    await prepareTable(page);

    await page.getByTestId("table-cell-input").nth(2).fill("Updated Vivan");

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content).toContain("Updated Vivan");
    expect(content).not.toContain("| Vivan |");
  });

  test("should not export an empty table", async ({ page }) => {
    const exportButton = page.getByRole("button", {
      name: /export markdown|download markdown/i,
    });

    await expect(exportButton).toBeDisabled();
  });

  test("should allow repeated Markdown exports", async ({ page }) => {
    await prepareTable(page);

    for (let i = 0; i < 2; i++) {
      const downloadPromise = page.waitForEvent("download");

      await page.getByRole("button", {
        name: /export markdown|download markdown/i,
      }).click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.md$/i);
    }
  });

  test("should not export undefined or null values", async ({
    page,
  }, testInfo) => {
    await prepareTable(page);

    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export markdown|download markdown/i,
    }).click();

    const download = await downloadPromise;
    const filePath = testInfo.outputPath(download.suggestedFilename());

    await download.saveAs(filePath);

    const content = await readFile(filePath, "utf-8");

    expect(content).not.toMatch(/\bundefined\b/);
    expect(content).not.toMatch(/\bnull\b/);
  });
});
