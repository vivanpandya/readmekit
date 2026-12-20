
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

test.describe("ReadmeKit - Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HOME_PAGE);
  });

  test("should load the homepage successfully", async ({ page }) => {
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("body")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
  });

  test("should display a meaningful page title", async ({ page }) => {
    await expect(page).toHaveTitle(/readmekit/i);
  });

  test("should display the ReadmeKit brand", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: /readmekit/i }).first()
    ).toBeVisible();
  });

  test("should display the main navigation", async ({ page }) => {
    await expect(page.getByRole("navigation").first()).toBeVisible();
  });

  test("should display the homepage hero section", async ({ page }) => {
    await expect(page.getByTestId("hero-section")).toBeVisible();
  });

  test("should display a main heading in the hero section", async ({
    page,
  }) => {
    const heading = page.getByTestId("hero-section").getByRole("heading", {
      level: 1,
    });

    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/\S+/);
  });

  test("should display the product description", async ({ page }) => {
    await expect(
      page.getByTestId("hero-description")
    ).toBeVisible();
  });

  test("should display the primary call-to-action", async ({ page }) => {
    await expect(
      page.getByRole("link", {
        name: /explore tools|get started|start creating/i,
      }).first()
    ).toBeVisible();
  });

  test("should navigate to the README Builder from the primary CTA", async ({
    page,
  }) => {
    const cta = page.getByRole("link", {
      name: /explore tools|get started|start creating/i,
    }).first();

    await cta.click();

    await expect(page).toHaveURL(
      /\/tools\/readme-builder\/?$|\/#tools$/
    );
  });

  test("should display the available tools section", async ({ page }) => {
    await expect(page.getByTestId("tools-section")).toBeVisible();
  });

  test("should display all six ReadmeKit tools", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");

    await expect(toolCards).toHaveCount(6);
  });

  test("should display a title for every tool card", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");
    const count = await toolCards.count();

    expect(count).toBe(6);

    for (let i = 0; i < count; i++) {
      await expect(
        toolCards.nth(i).getByRole("heading")
      ).toBeVisible();
    }
  });

  test("should display descriptions for tool cards", async ({ page }) => {
    const toolCards = page.getByTestId("tool-card");
    const count = await toolCards.count();

    for (let i = 0; i < count; i++) {
      await expect(toolCards.nth(i)).toContainText(/\S+/);
    }
  });

  for (const tool of TOOL_ROUTES) {
    test(`should navigate to ${tool.path} from the homepage`, async ({
      page,
    }) => {
      const toolLink = page.getByRole("link", {
        name: tool.name,
      }).first();

      await expect(toolLink).toBeVisible();

      await toolLink.click();

      await expect(page).toHaveURL(
        new RegExp(`${tool.path.replaceAll("/", "\\/")}/?$`)
      );

      await expect(page.locator("main")).toBeVisible();
    });
  }

  test("should display the privacy information section", async ({ page }) => {
    await expect(
      page.getByTestId("privacy-section")
    ).toBeVisible();
  });

  test("should communicate the client-side processing approach", async ({
    page,
  }) => {
    await expect(
      page.getByTestId("privacy-section")
    ).toContainText(/browser|local|client.?side/i);
  });

  test("should display the homepage footer", async ({ page }) => {
    await expect(page.locator("footer")).toBeVisible();
  });

  test("should display copyright or product information in the footer", async ({
    page,
  }) => {
    const footer = page.locator("footer");

    await expect(footer).toContainText(/readmekit/i);
  });

  test("should not display broken images", async ({ page }) => {
    const images = page.locator("img");
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const image = images.nth(i);

      await expect(image).toHaveJSProperty("complete", true);

      const naturalWidth = await image.evaluate(
        (element: HTMLImageElement) => element.naturalWidth
      );

      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test("should provide accessible names for homepage links", async ({
    page,
  }) => {
    const links = page.getByRole("link");
    const count = await links.count();

    for (let i = 0; i < count; i++) {
      await expect(links.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });

  test("should provide accessible names for homepage buttons", async ({
    page,
  }) => {
    const buttons = page.getByRole("button");
    const count = await buttons.count();

    for (let i = 0; i < count; i++) {
      await expect(buttons.nth(i)).toHaveAccessibleName(/\S+/);
    }
  });

  test("should have exactly one main landmark", async ({ page }) => {
    await expect(page.locator("main")).toHaveCount(1);
  });

  test("should not have horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({
      width: 375,
      height: 812,
    });

    const hasOverflow = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasOverflow).toBe(false);
  });

  test("should display homepage correctly on tablet", async ({ page }) => {
    await page.setViewportSize({
      width: 768,
      height: 1024,
    });

    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByTestId("hero-section")).toBeVisible();
    await expect(page.getByTestId("tools-section")).toBeVisible();
  });

  test("should display homepage correctly on desktop", async ({ page }) => {
    await page.setViewportSize({
      width: 1440,
      height: 900,
    });

    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByTestId("hero-section")).toBeVisible();
    await expect(page.getByTestId("tools-section")).toBeVisible();
  });

  test("should not display JavaScript errors during homepage loading", async ({
    page,
  }) => {
    const errors: string[] = [];

    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    expect(errors).toEqual([]);
  });
});
