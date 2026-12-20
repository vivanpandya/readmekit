
import { test, expect } from "@playwright/test";
import { readFile, stat } from "node:fs/promises";

/**
 * ReadmeKit - Mermaid Diagram Export E2E Tests
 *
 * Tests SVG, PNG, and Mermaid source export workflows.
 */

const MERMAID_PAGE = "/tools/mermaid-editor";

test.describe("Mermaid Editor - Diagram Export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(MERMAID_PAGE);

    // Wait for the diagram preview to become available.
    await expect(
      page.getByTestId("mermaid-preview")
    ).toBeVisible();

    await expect(
      page.getByTestId("mermaid-preview").locator("svg").first()
    ).toBeVisible();
  });

  // ==========================================
  // Export Interface
  // ==========================================

  test("should display the diagram export interface", async ({ page }) => {
    await expect(
      page.getByTestId("diagram-export")
    ).toBeVisible();
  });

  test("should provide an SVG export option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /export svg/i })
    ).toBeVisible();
  });

  test("should provide a PNG export option", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /export png/i })
    ).toBeVisible();
  });

  test("should provide a Mermaid source export option", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", {
        name: /export.*(mermaid|source|mmd)|download.*(mermaid|source|mmd)/i,
      })
    ).toBeVisible();
  });

  // ==========================================
  // SVG Export
  // ==========================================

  test("should download the diagram as an SVG file", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export svg/i,
    }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.svg$/i);
    expect(await download.failure()).toBeNull();
  });

  test("should download valid SVG content", async ({ page }, testInfo) => {
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export svg/i,
    }).click();

    const download = await downloadPromise;

    const filePath = testInfo.outputPath(
      download.suggestedFilename()
    );

    await download.saveAs(filePath);

    const fileStats = await stat(filePath);
    const content = await readFile(filePath, "utf-8");

    expect(fileStats.size).toBeGreaterThan(0);
    expect(content).toContain("<svg");
    expect(content).toContain("</svg>");
  });

  // ==========================================
  // PNG Export
  // ==========================================

  test("should download the diagram as a PNG file", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export png/i,
    }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.png$/i);
    expect(await download.failure()).toBeNull();
  });

  test("should download a valid PNG image", async ({ page }, testInfo) => {
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("button", {
      name: /export png/i,
    }).click();

    const download = await downloadPromise;

    const filePath = testInfo.outputPath(
      download.suggestedFilename()
    );

    await download.saveAs(filePath);

    const fileStats = await stat(filePath);
    const buffer = await readFile(filePath);

    // PNG files begin with this eight-byte signature.
    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47,
      0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    expect(fileStats.size).toBeGreaterThan(8);

    expect(
      buffer.subarray(0, 8).equals(pngSignature)
    ).toBe(true);
  });

  // ==========================================
  // Mermaid Source Export
  // ==========================================

  test("should download the Mermaid source file", async ({ page }) => {
    const sourceButton = page.getByRole("button", {
      name: /export.*(mermaid|source|mmd)|download.*(mermaid|source|mmd)/i,
    });

    const downloadPromise = page.waitForEvent("download");

    await sourceButton.click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.mmd$/i);
    expect(await download.failure()).toBeNull();
  });

  test("should download readable Mermaid source content", async ({
    page,
  }, testInfo) => {
    const sourceButton = page.getByRole("button", {
      name: /export.*(mermaid|source|mmd)|download.*(mermaid|source|mmd)/i,
    });

    const downloadPromise = page.waitForEvent("download");

    await sourceButton.click();

    const download = await downloadPromise;

    const filePath = testInfo.outputPath(
      download.suggestedFilename()
    );

    await download.saveAs(filePath);

    const fileStats = await stat(filePath);
    const content = await readFile(filePath, "utf-8");

    expect(fileStats.size).toBeGreaterThan(0);
    expect(content.trim()).not.toBe("");

    // Common Mermaid diagram definitions.
    expect(content).toMatch(
      /^\s*(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|journey|gantt|pie|mindmap|timeline)\b/im
    );
  });

  // ==========================================
  // Repeated Export
  // ==========================================

  test("should allow exporting the SVG more than once", async ({
    page,
  }) => {
    const exportButton = page.getByRole("button", {
      name: /export svg/i,
    });

    for (let index = 0; index < 2; index += 1) {
      const downloadPromise = page.waitForEvent("download");

      await exportButton.click();

      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.svg$/i);
      expect(await download.failure()).toBeNull();
    }
  });
});
