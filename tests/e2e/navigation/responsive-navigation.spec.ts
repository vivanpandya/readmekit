
import { test, expect } from "@playwright/test";

const HOME_PAGE = "/";

const VIEWPORTS = [
  { name: "mobile-small", width: 320, height: 740 },
  { name: "mobile", width: 375, height: 812 },
  { name: "mobile-large", width: 430, height: 932 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
];

test.describe("Responsive Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HOME_PAGE);
  });

  for (const viewport of VIEWPORTS) {
    test(`should render navigation correctly on ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      const navigation = page.getByRole("navigation").first();

      await expect(navigation).toBeVisible();
    });
  }

  test("should not cause horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth >
        document.documentElement.clientWidth;
    });

    expect(hasHorizontalOverflow).toBe(false);
  });

  test("should not cause horizontal overflow on tablet", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth >
        document.documentElement.clientWidth;
    });

    expect(hasHorizontalOverflow).toBe(false);
  });

  test("should display desktop navigation on large screens", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await expect(menuButton).toBeHidden();
    await expect(page.getByRole("navigation").first()).toBeVisible();
  });

  test("should display mobile menu button on small screens", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await expect(menuButton).toBeVisible();
  });

  test("should open mobile navigation menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await menuButton.click();

    await expect(
      page.getByRole("navigation").last(),
    ).toBeVisible();
  });

  test("should close mobile navigation menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.getByRole("button", {
      name: /open menu|menu/i,
    }).click();

    const closeButton = page.getByRole("button", {
      name: /close menu/i,
    });

    await expect(closeButton).toBeVisible();
    await closeButton.click();

    await expect(closeButton).toBeHidden();
  });

  test("should close mobile menu after selecting a navigation link", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.getByRole("button", {
      name: /open menu|menu/i,
    }).click();

    await page.getByRole("link", {
      name: /mermaid editor/i,
    }).last().click();

    await expect(page).toHaveURL(/\/tools\/mermaid-editor\/?$/);
    await expect(
      page.getByRole("button", { name: /close menu/i }),
    ).toBeHidden();
  });

  test("should keep the brand link visible on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await expect(
      page.getByRole("link", { name: /readmekit/i }).first(),
    ).toBeVisible();
  });

  test("should allow navigation after resizing from desktop to mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.setViewportSize({ width: 375, height: 812 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await expect(menuButton).toBeVisible();
    await menuButton.click();

    await expect(
      page.getByRole("navigation").last(),
    ).toBeVisible();
  });

  test("should allow navigation after resizing from mobile to desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.setViewportSize({ width: 1440, height: 900 });

    await expect(
      page.getByRole("navigation").first(),
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /open menu|menu/i }),
    ).toBeHidden();
  });

  test("should keep navigation links within the viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.getByRole("button", {
      name: /open menu|menu/i,
    }).click();

    const links = page.getByRole("navigation").last().getByRole("link");
    const count = await links.count();

    for (let i = 0; i < count; i++) {
      const box = await links.nth(i).boundingBox();

      expect(box).not.toBeNull();

      if (box) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(375);
      }
    }
  });

  test("should keep navigation usable at browser zoom-like narrow widths", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 740 });

    await expect(
      page.getByRole("link", { name: /readmekit/i }).first(),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth >
        document.documentElement.clientWidth;
    });

    expect(hasHorizontalOverflow).toBe(false);
  });
});
