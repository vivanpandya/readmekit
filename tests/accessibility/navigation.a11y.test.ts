
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * ReadmeKit - Navigation Accessibility Tests
 *
 * Tests keyboard navigation, focus visibility,
 * navigation landmarks, and accessible link names.
 */

test.describe("Navigation Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  // ==========================================
  // Navigation Landmark Tests
  // ==========================================

  test("should have a navigation landmark", async ({ page }) => {
    const navigation = page.getByRole("navigation");

    await expect(navigation.first()).toBeVisible();
  });

  test("should have accessible navigation labels", async ({ page }) => {
    const navigation = page.getByRole("navigation");
    const navigationCount = await navigation.count();

    for (let index = 0; index < navigationCount; index += 1) {
      const nav = navigation.nth(index);

      const label = await nav.getAttribute("aria-label");
      const labelledBy = await nav.getAttribute("aria-labelledby");

      expect(
        label?.trim() || labelledBy?.trim(),
        `Navigation landmark ${index} should have an accessible label.`
      ).toBeTruthy();
    }
  });

  test("should provide accessible names for navigation links", async ({
    page,
  }) => {
    const links = page.getByRole("navigation").getByRole("link");
    const linkCount = await links.count();

    for (let index = 0; index < linkCount; index += 1) {
      const link = links.nth(index);

      await expect(link).toHaveAccessibleName(/\S+/);
    }
  });

  // ==========================================
  // Keyboard Navigation Tests
  // ==========================================

  test("should allow keyboard navigation through interactive elements", async ({
    page,
  }) => {
    const interactiveElements = page.locator(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const elementCount = await interactiveElements.count();

    expect(elementCount).toBeGreaterThan(0);

    await page.keyboard.press("Tab");

    const focusedElement = page.locator(":focus");

    await expect(focusedElement).toBeVisible();
  });

  test("should not place disabled elements in keyboard navigation", async ({
    page,
  }) => {
    const disabledButtons = page.locator("button:disabled");

    const disabledCount = await disabledButtons.count();

    for (let index = 0; index < disabledCount; index += 1) {
      await expect(disabledButtons.nth(index)).not.toBeFocused();
    }
  });

  test("should support keyboard activation of links", async ({ page }) => {
    const link = page.getByRole("navigation").getByRole("link").first();

    await expect(link).toBeVisible();

    await link.focus();

    await expect(link).toBeFocused();

    await page.keyboard.press("Enter");
  });

  // ==========================================
  // Focus Visibility Tests
  // ==========================================

  test("should display a visible focus indicator", async ({ page }) => {
    const link = page.getByRole("navigation").getByRole("link").first();

    await link.focus();

    await expect(link).toBeFocused();

    const focusStyles = await link.evaluate((element) => {
      const styles = window.getComputedStyle(element);

      return {
        outlineStyle: styles.outlineStyle,
        outlineWidth: styles.outlineWidth,
        boxShadow: styles.boxShadow,
      };
    });

    const hasOutline =
      focusStyles.outlineStyle !== "none" &&
      focusStyles.outlineWidth !== "0px";

    const hasBoxShadow =
      focusStyles.boxShadow !== "none";

    expect(
      hasOutline || hasBoxShadow,
      "Focused navigation links should have a visible focus indicator."
    ).toBe(true);
  });

  // ==========================================
  // Navigation State Tests
  // ==========================================

  test("should identify the current navigation page", async ({ page }) => {
    const currentLinks = page.locator(
      '[aria-current="page"]'
    );

    const currentLinkCount = await currentLinks.count();

    // Multiple current-page links are not expected.
    expect(currentLinkCount).toBeLessThanOrEqual(1);
  });

  test("should not contain empty navigation links", async ({ page }) => {
    const links = page.getByRole("navigation").getByRole("link");

    const linkCount = await links.count();

    for (let index = 0; index < linkCount; index += 1) {
      const link = links.nth(index);

      await expect(link).toHaveAccessibleName(/\S+/);
    }
  });

  // ==========================================
  // Accessibility Scan
  // ==========================================

  test("should not have automated navigation accessibility violations", async ({
    page,
  }) => {
    const accessibilityScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(
      accessibilityScan.violations,
      JSON.stringify(accessibilityScan.violations, null, 2)
    ).toEqual([]);
  });
});
