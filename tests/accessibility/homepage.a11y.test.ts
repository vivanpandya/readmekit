
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * ReadmeKit - Homepage Accessibility Tests
 *
 * Checks homepage accessibility using axe-core.
 */

test.describe("Homepage Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should load the homepage successfully", async ({ page }) => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("body")).toBeVisible();
  });

  test("should have a meaningful page title", async ({ page }) => {
    const title = await page.title();

    expect(title.trim().length).toBeGreaterThan(0);
  });

  test("should have a main landmark", async ({ page }) => {
    await expect(page.locator("main")).toHaveCount(1);
  });

  test("should have accessible images", async ({ page }) => {
    const images = page.locator("img");
    const imageCount = await images.count();

    for (let index = 0; index < imageCount; index += 1) {
      const image = images.nth(index);

      const alt = await image.getAttribute("alt");
      const role = await image.getAttribute("role");

      const isDecorative = role === "presentation" || role === "none";

      expect(
        alt !== null || isDecorative,
        `Image at index ${index} should have alt text or be marked decorative.`
      ).toBe(true);
    }
  });

  test("should have accessible links", async ({ page }) => {
    const links = page.getByRole("link");
    const linkCount = await links.count();

    for (let index = 0; index < linkCount; index += 1) {
      const link = links.nth(index);

      const accessibleName = await link.getAttribute("aria-label");
      const text = await link.innerText();

      expect(
        accessibleName?.trim() || text.trim(),
        `Link at index ${index} should have an accessible name.`
      ).not.toBe("");
    }
  });

  test("should have accessible buttons", async ({ page }) => {
    const buttons = page.getByRole("button");
    const buttonCount = await buttons.count();

    for (let index = 0; index < buttonCount; index += 1) {
      const button = buttons.nth(index);

      const accessibleName = await button.getAttribute("aria-label");
      const text = await button.innerText();

      expect(
        accessibleName?.trim() || text.trim(),
        `Button at index ${index} should have an accessible name.`
      ).not.toBe("");
    }
  });

  test("should not contain automatically detectable accessibility violations", async ({
    page,
  }) => {
    const accessibilityScan = await new AxeBuilder({ page }).analyze();

    expect(
      accessibilityScan.violations,
      JSON.stringify(accessibilityScan.violations, null, 2)
    ).toEqual([]);
  });
});
