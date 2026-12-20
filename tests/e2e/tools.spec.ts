
import { test, expect } from "@playwright/test";

const HOME_PAGE = "/";

const TOOLS = [
  {
    name: /DOCX to README/i,
    path: "/tools/docx-to-readme",
    description: /docx|document|convert/i,
  },
  {
    name: /Split README/i,
    path: "/tools/split-readme",
    description: /split|section|markdown/i,
  },
  {
    name: /README Builder/i,
    path: "/tools/readme-builder",
    description: /build|create|generate/i,
  },
  {
    name: /Table Generator/i,
    path: "/tools/table-generator",
    description: /table|markdown/i,
  },
  {
    name: /Mermaid Editor/i,
    path: "/tools/mermaid-editor",
    description: /diagram|mermaid|flowchart/i,
  },
  {
    name: /README Formatter/i,
    path: "/tools/readme-formatter",
    description: /format|markdown|clean/i,
  },
];

test.describe("ReadmeKit - Tools", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HOME_PAGE);
  });

  test("should display the tools section", async ({ page }) => {
    await expect(page.getByTestId("tools-section")).toBeVisible();
  });

  test("should display the tools section heading", async ({ page }) => {
    const heading = page
      .getByTestId("tools-section")
      .getByRole("heading");

    await expect(heading.first()).toBeVisible();
  });

  test("should display all six available tools", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");

    await expect(toolCards).toHaveCount(TOOLS.length);
  });

  test("should display a title for every tool", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");

    for (let i = 0; i < TOOLS.length; i++) {
      await expect(
        toolCards.nth(i).getByRole("heading")
      ).toBeVisible();
    }
  });

  test("should display all expected tool names", async ({ page }) => {
    for (const tool of TOOLS) {
      await expect(
        page.getByRole("link", { name: tool.name }).first()
      ).toBeVisible();
    }
  });

  test("should display descriptions for all tools", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");

    for (let i = 0; i < TOOLS.length; i++) {
      await expect(toolCards.nth(i)).toContainText(/\S+/);
    }
  });

  test("should display a description relevant to each tool", async ({
    page,
  }) => {
    const toolCards = page.getByTestId("tool-card");

    for (let i = 0; i < TOOLS.length; i++) {
      await expect(toolCards.nth(i)).toContainText(
        TOOLS[i].description
      );
    }
  });

  test("should provide a navigation link for every tool", async ({
    page,
  }) => {
    for (const tool of TOOLS) {
      const link = page.getByRole("link", {
        name: tool.name,
      }).first();

      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", tool.path);
    }
  });

  for (const tool of TOOLS) {
    test(`should navigate to ${tool.path}`, async ({ page }) => {
      const toolLink = page.getByRole("link", {
        name: tool.name,
      }).first();

      await toolLink.click();

      await expect(page).toHaveURL(
        new RegExp(`${tool.path.replaceAll("/", "\\/")}/?$`)
      );

      await expect(page.locator("main")).toBeVisible();
    });
  }

  test("should open the DOCX to README tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[0].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/docx-to-readme\/?$/);
  });

  test("should open the Split README tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[1].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/split-readme\/?$/);
  });

  test("should open the README Builder tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[2].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/readme-builder\/?$/);
  });

  test("should open the Table Generator tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[3].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/table-generator\/?$/);
  });

  test("should open the Mermaid Editor tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[4].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/mermaid-editor\/?$/);
  });

  test("should open the README Formatter tool", async ({ page }) => {
    await page.getByRole("link", { name: TOOLS[5].name }).first().click();

    await expect(page).toHaveURL(/\/tools\/readme-formatter\/?$/);
  });

  test("should provide accessible names for all tool links", async ({
    page,
  }) => {
    const toolCards = page.getByTestId("tool-card");

    for (let i = 0; i < TOOLS.length; i++) {
      const link = toolCards.nth(i).getByRole("link").first();

      await expect(link).toHaveAccessibleName(/\S+/);
    }
  });

  test("should make tool cards keyboard accessible", async ({ page }) => {
    const toolLinks = page.getByTestId("tool-card").getByRole("link");
    const firstLink = toolLinks.first();

    await firstLink.focus();

    await expect(firstLink).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/tools\/.+/);
  });

  test("should display tools correctly on mobile", async ({ page }) => {
    await page.setViewportSize({
      width: 375,
      height: 812,
    });

    await expect(page.getByTestId("tools-section")).toBeVisible();

    const toolCards = page.getByTestId("tool-card");

    await expect(toolCards).toHaveCount(TOOLS.length);
  });

  test("should not cause horizontal overflow on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({
      width: 320,
      height: 740,
    });

    const hasOverflow = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasOverflow).toBe(false);
  });

  test("should display tools correctly on tablet", async ({ page }) => {
    await page.setViewportSize({
      width: 768,
      height: 1024,
    });

    await expect(page.getByTestId("tools-section")).toBeVisible();
    await expect(page.getByTestId("tool-card")).toHaveCount(TOOLS.length);
  });

  test("should display tools correctly on desktop", async ({ page }) => {
    await page.setViewportSize({
      width: 1440,
      height: 900,
    });

    await expect(page.getByTestId("tools-section")).toBeVisible();
    await expect(page.getByTestId("tool-card")).toHaveCount(TOOLS.length);
  });

  test("should not contain broken internal tool links", async ({ page }) => {
    const links = page.getByTestId("tool-card").getByRole("link");

    const count = await links.count();

    expect(count).toBe(TOOLS.length);

    for (let i = 0; i < count; i++) {
      const href = await links.nth(i).getAttribute("href");

      expect(href).toBeTruthy();
      expect(href).toMatch(/^\/tools\//);
    }
  });
});
