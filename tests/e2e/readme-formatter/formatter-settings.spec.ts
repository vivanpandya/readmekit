
import { test, expect } from "@playwright/test";

const FORMATTER_PAGE = "/tools/readme-formatter";

test.describe("README Formatter - Settings", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FORMATTER_PAGE);
  });

  test("should display the formatter settings panel", async ({ page }) => {
    await expect(page.getByTestId("formatter-settings")).toBeVisible();
  });

  test("should display available formatting options", async ({ page }) => {
    const settings = page.getByTestId("formatter-settings");

    await expect(settings.locator("input, select, button").first()).toBeVisible();
  });

  test("should display formatting settings with accessible labels", async ({
    page,
  }) => {
    const settings = page.getByTestId("formatter-settings");
    const controls = settings.locator("input, select");

    const count = await controls.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const control = controls.nth(i);

      const type = await control.getAttribute("type");

      if (type === "checkbox" || type === "radio") {
        await expect(control).toHaveAccessibleName(/\S+/);
      }
    }
  });

  test("should allow enabling and disabling formatting options", async ({
    page,
  }) => {
    const settings = page.getByTestId("formatter-settings");
    const checkbox = settings.locator('input[type="checkbox"]').first();

    await expect(checkbox).toBeVisible();

    const initialState = await checkbox.isChecked();

    if (initialState) {
      await checkbox.uncheck();
      await expect(checkbox).not.toBeChecked();

      await checkbox.check();
      await expect(checkbox).toBeChecked();
    } else {
      await checkbox.check();
      await expect(checkbox).toBeChecked();

      await checkbox.uncheck();
      await expect(checkbox).not.toBeChecked();
    }
  });

  test("should update formatted output when settings change", async ({
    page,
  }) => {
    const editor = page.getByTestId("markdown-editor");
    const output = page.getByTestId("formatted-output");
    const settings = page.getByTestId("formatter-settings");

    await editor.fill("#    ReadmeKit\n\n\nA README toolkit.");

    const checkbox = settings.locator('input[type="checkbox"]').first();

    const previousOutput = await output.innerText();

    await checkbox.setChecked(!(await checkbox.isChecked()));

    await expect
      .poll(async () => output.innerText())
      .not.toBe(previousOutput);
  });

  test("should preserve the input content when changing settings", async ({
    page,
  }) => {
    const editor = page.getByTestId("markdown-editor");
    const input = "# ReadmeKit\n\nA privacy-first README toolkit.";

    await editor.fill(input);

    const settings = page.getByTestId("formatter-settings");
    const checkbox = settings.locator('input[type="checkbox"]').first();

    await checkbox.setChecked(!(await checkbox.isChecked()));

    await expect(editor).toHaveValue(input);
  });

  test("should allow changing indentation settings when available", async ({
    page,
  }) => {
    const indentation = page.getByLabel(/indentation|indent size/i);

    test.skip(
      (await indentation.count()) === 0,
      "Indentation setting is not available."
    );

    await expect(indentation).toBeVisible();

    if (await indentation.evaluate((element) => element.tagName === "SELECT")) {
      await indentation.selectOption({ index: 0 });
    } else {
      await indentation.fill("4");
    }
  });

  test("should allow changing line wrapping settings when available", async ({
    page,
  }) => {
    const wrapping = page.getByLabel(/line wrap|word wrap/i);

    test.skip(
      (await wrapping.count()) === 0,
      "Line wrapping setting is not available."
    );

    await expect(wrapping).toBeVisible();

    const type = await wrapping.getAttribute("type");

    if (type === "checkbox") {
      await wrapping.setChecked(!(await wrapping.isChecked()));
    } else {
      await wrapping.selectOption({ index: 0 });
    }
  });

  test("should allow changing trailing whitespace settings when available", async ({
    page,
  }) => {
    const whitespace = page.getByLabel(/trailing whitespace/i);

    test.skip(
      (await whitespace.count()) === 0,
      "Trailing whitespace setting is not available."
    );

    await expect(whitespace).toBeVisible();

    await whitespace.setChecked(!(await whitespace.isChecked()));
  });

  test("should keep formatted output visible after changing settings", async ({
    page,
  }) => {
    const output = page.getByTestId("formatted-output");
    const settings = page.getByTestId("formatter-settings");

    const checkbox = settings.locator('input[type="checkbox"]').first();

    await checkbox.setChecked(!(await checkbox.isChecked()));

    await expect(output).toBeVisible();
  });

  test("should provide a reset settings control when available", async ({
    page,
  }) => {
    const resetButton = page.getByRole("button", {
      name: /reset settings|reset defaults/i,
    });

    test.skip(
      (await resetButton.count()) === 0,
      "Reset settings control is not available."
    );

    await expect(resetButton).toBeVisible();
    await expect(resetButton).toBeEnabled();
  });

  test("should restore default settings when reset is available", async ({
    page,
  }) => {
    const resetButton = page.getByRole("button", {
      name: /reset settings|reset defaults/i,
    });

    test.skip(
      (await resetButton.count()) === 0,
      "Reset settings control is not available."
    );

    const settings = page.getByTestId("formatter-settings");
    const checkbox = settings.locator('input[type="checkbox"]').first();

    const initialState = await checkbox.isChecked();

    await checkbox.setChecked(!initialState);
    await resetButton.click();

    await expect(checkbox).toHaveJSProperty("checked", initialState);
  });

  test("should not generate undefined or null values in formatted output", async ({
    page,
  }) => {
    const output = await page.getByTestId("formatted-output").innerText();

    expect(output).not.toMatch(/\bundefined\b/);
    expect(output).not.toMatch(/\bnull\b/);
  });

  test("should support keyboard interaction with settings", async ({ page }) => {
    const checkbox = page
      .getByTestId("formatter-settings")
      .locator('input[type="checkbox"]')
      .first();

    await checkbox.focus();
    await expect(checkbox).toBeFocused();

    await page.keyboard.press("Space");

    await expect(checkbox).toBeChecked();
  });
});
