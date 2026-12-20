
import { test, expect } from "@playwright/test";

const HOME_PAGE = "/";

const TOOL_ROUTES = [
  {
    name: /DOCX to README/i,
    path: "/tools/docx-to-readme",
  },
  {
    name: /Split README/i,
    path: "/tools/split-readme",
  },
  {
    name: /README Builder/i,
    path: "/tools/readme-builder",
  },
  {
    name: /Table Generator/i,
    path: "/tools/table-generator",
  },
  {
    name: /Mermaid Editor/i,
    path: "/tools/mermaid-editor",
  },
  {
    name: /README Formatter/i,
    path: "/tools/readme-formatter",
  },
];

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HOME_PAGE);
  });

  test("should load the homepage successfully", async ({ page }) => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("body")).toBeVisible();
  });

  test("should display the main navigation", async ({ page }) => {
    const navigation = page.getByRole("navigation").first();

    await expect(navigation).toBeVisible();
  });

  test("should display the ReadmeKit brand or logo link", async ({ page }) => {
    const brandLink = page.getByRole("link", {
      name: /readmekit/i,
    });

    await expect(brandLink.first()).toBeVisible();
  });

  test("should navigate to the homepage when the brand link is clicked", async ({
    page,
  }) => {
    await page.goto("/tools/mermaid-editor");

    await page.getByRole("link", { name: /readmekit/i }).first().click();

    await expect(page).toHaveURL(/\/$/);
  });

  test("should display navigation links for available tools", async ({ page }) => {
    const navigation = page.getByRole("navigation").first();

    await expect(navigation.getByRole("link").first()).toBeVisible();
  });

  for (const tool of TOOL_ROUTES) {
    test(`should navigate to ${tool.path}`, async ({ page }) => {
      const toolLink = page.getByRole("link", {
        name: tool.name,
      }).first();

      await expect(toolLink).toBeVisible();

      await toolLink.click();

      await expect(page).toHaveURL(new RegExp(`${tool.path.replaceAll("/", "\\/")}/?$`));
      await expect(page.locator("main")).toBeVisible();
    });
  }

  test("should navigate back using browser history", async ({ page }) => {
    await page.goto("/tools/mermaid-editor");

    await page.goBack();

    await expect(page).toHaveURL(/\/$/);
  });

  test("should navigate forward using browser history", async ({ page }) => {
    await page.goto("/tools/mermaid-editor");

    await page.goBack();
    await page.goForward();

    await expect(page).toHaveURL(/\/tools\/mermaid-editor\/?$/);
  });

  test("should not contain broken internal navigation links", async ({ page }) => {
    const links = page.locator('a[href^="/"]');
    const count = await links.count();

    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute("href");

      expect(href).toBeTruthy();
      expect(href).not.toBe("#");
    }
  });

  test("should support keyboard navigation through links", async ({ page }) => {
    await page.keyboard.press("Tab");

    const focusedElement = page.locator(":focus");

    await expect(focusedElement).toBeVisible();
  });

  test("should open and close the mobile navigation menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const navigation = page.getByRole("navigation").last();

    await expect(navigation).toBeVisible();

    const closeButton = page.getByRole("button", {
      name: /close menu/i,
    });

    await expect(closeButton).toBeVisible();
    await closeButton.click();
  });

  test("should navigate to a tool from the mobile menu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    const menuButton = page.getByRole("button", {
      name: /open menu|menu/i,
    });

    await menuButton.click();

    await page.getByRole("link", { name: /mermaid editor/i }).last().click();

    await expect(page).toHaveURL(/\/tools\/mermaid-editor\/?$/);
  });
});
