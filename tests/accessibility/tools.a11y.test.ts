
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * ReadmeKit - Tools Accessibility Tests
 *
 * Tests accessibility of all six README tools.
 */

const TOOL_ROUTES = [
  {
    name: "DOCX to README",
    path: "/tools/docx-to-readme",
  },
  {
    name: "README Splitter",
    path: "/tools/split-readme",
  },
  {
    name: "README Builder",
    path: "/tools/readme-builder",
  },
  {
    name: "Markdown Table Generator",
    path: "/tools/table-generator",
  },
  {
    name: "Mermaid Diagram Editor",
    path: "/tools/mermaid-editor",
  },
  {
    name: "README Formatter",
    path: "/tools/readme-formatter",
  },
] as const;

test.describe("Tools Accessibility", () => {
  // ==========================================
  // Individual Tool Page Tests
  // ==========================================

  for (const tool of TOOL_ROUTES) {
    test.describe(`${tool.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(tool.path);
      });

      test("should load the tool page successfully", async ({ page }) => {
        await expect(page.locator("body")).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`${tool.path}$`));
      });

      test("should have a meaningful page title", async ({ page }) => {
        const title = await page.title();

        expect(title.trim().length).toBeGreaterThan(0);
      });

      test("should have a main landmark", async ({ page }) => {
        await expect(page.locator("main")).toHaveCount(1);
      });

      test("should have accessible page headings", async ({ page }) => {
        const headings = page.getByRole("heading");

        await expect(headings.first()).toBeVisible();
        expect(await headings.count()).toBeGreaterThan(0);
      });

      test("should have accessible form controls", async ({ page }) => {
        const controls = page.locator(
          'input:not([type="hidden"]), select, textarea'
        );

        const controlCount = await controls.count();

        for (let index = 0; index < controlCount; index += 1) {
          const control = controls.nth(index);

          const isDisabled = await control.isDisabled();

          if (isDisabled) continue;

          const accessibleName = await control.evaluate((element) => {
            const input = element as HTMLInputElement;
            const id = input.id;

            const associatedLabel = id
              ? document.querySelector(`label[for="${CSS.escape(id)}"]`)
              : null;

            return (
              input.getAttribute("aria-label")?.trim() ||
              input.getAttribute("aria-labelledby")?.trim() ||
              associatedLabel?.textContent?.trim() ||
              ""
            );
          });

          expect(
            accessibleName,
            `${tool.name}: Form control ${index} should have an accessible name.`
          ).not.toBe("");
        }
      });

      test("should have accessible buttons", async ({ page }) => {
        const buttons = page.getByRole("button");
        const buttonCount = await buttons.count();

        for (let index = 0; index < buttonCount; index += 1) {
          await expect(buttons.nth(index)).toHaveAccessibleName(/\S+/);
        }
      });

      test("should have accessible links", async ({ page }) => {
        const links = page.getByRole("link");
        const linkCount = await links.count();

        for (let index = 0; index < linkCount; index += 1) {
          await expect(links.nth(index)).toHaveAccessibleName(/\S+/);
        }
      });

      test("should have alternative text for meaningful images", async ({
        page,
      }) => {
        const images = page.locator("img");
        const imageCount = await images.count();

        for (let index = 0; index < imageCount; index += 1) {
          const image = images.nth(index);

          const alt = await image.getAttribute("alt");
          const role = await image.getAttribute("role");

          const isDecorative =
            role === "presentation" || role === "none";

          expect(
            alt !== null || isDecorative,
            `${tool.name}: Image ${index} should have alt text or be decorative.`
          ).toBe(true);
        }
      });

      // ==========================================
      // Keyboard Accessibility
      // ==========================================

      test("should support keyboard focus on interactive elements", async ({
        page,
      }) => {
        const interactiveElements = page.locator(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
        );

        expect(await interactiveElements.count()).toBeGreaterThan(0);

        await page.keyboard.press("Tab");

        await expect(page.locator(":focus")).toBeVisible();
      });

      // ==========================================
      // Automated Accessibility Scan
      // ==========================================

      test("should not contain automated WCAG accessibility violations", async ({
        page,
      }) => {
        const accessibilityScan = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();

        expect(
          accessibilityScan.violations,
          `${tool.name} accessibility violations:\n${JSON.stringify(
            accessibilityScan.violations,
            null,
            2
          )}`
        ).toEqual([]);
      });
    });
  }
});