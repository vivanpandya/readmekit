
import { test, expect } from "@playwright/test";

const SPLIT_PAGE = "/tools/split-readme";

const SAMPLE_MARKDOWN = `# ReadmeKit

A privacy-first README toolkit.

## Features

- Markdown formatting
- README generation

### Advanced Features

- Live preview
- Local processing

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

Run the application locally.

# Documentation

## API Reference

API documentation goes here.

## License

MIT
`;

test.describe("Split README - Split by Heading", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SPLIT_PAGE);
  });

  async function enterMarkdown(
    page: import("@playwright/test").Page,
    markdown = SAMPLE_MARKDOWN
  ) {
    await page.getByTestId("markdown-input").fill(markdown);
  }

  async function splitByHeading(
    page: import("@playwright/test").Page,
    level: string
  ) {
    const headingOption = page.getByLabel(/split by heading|heading level/i);

    await headingOption.selectOption(level);

    await page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    }).click();

    await expect(page.getByTestId("split-results")).toBeVisible();
  }

  test("should display the split-by-heading option", async ({ page }) => {
    await expect(
      page.getByLabel(/split by heading|heading level/i)
    ).toBeVisible();
  });

  test("should display available heading levels", async ({ page }) => {
    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    await expect(headingOption).toBeVisible();

    const options = headingOption.locator("option");

    expect(await options.count()).toBeGreaterThan(0);
  });

  test("should allow selecting H1 heading level", async ({ page }) => {
    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    await headingOption.selectOption("h1");

    await expect(headingOption).toHaveValue("h1");
  });

  test("should allow selecting H2 heading level", async ({ page }) => {
    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    await headingOption.selectOption("h2");

    await expect(headingOption).toHaveValue("h2");
  });

  test("should allow selecting H3 heading level when supported", async ({
    page,
  }) => {
    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    const h3Option = headingOption.locator('option[value="h3"]');

    test.skip(
      (await h3Option.count()) === 0,
      "H3 splitting is not supported by the current UI."
    );

    await headingOption.selectOption("h3");

    await expect(headingOption).toHaveValue("h3");
  });

  test("should split README using H1 headings", async ({ page }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h1");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(2);
  });

  test("should split README using H2 headings", async ({ page }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(6);
  });

  test("should split README using H3 headings when supported", async ({
    page,
  }) => {
    await enterMarkdown(page);

    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    const h3Option = headingOption.locator('option[value="h3"]');

    test.skip(
      (await h3Option.count()) === 0,
      "H3 splitting is not supported by the current UI."
    );

    await splitByHeading(page, "h3");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(2);
  });

  test("should preserve heading text in split results", async ({ page }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results.nth(0)).toContainText("Features");
    await expect(results.nth(1)).toContainText("Installation");
  });

  test("should preserve content under its corresponding heading", async ({
    page,
  }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results.nth(0)).toContainText("Markdown formatting");
    await expect(results.nth(1)).toContainText("npm install");
    await expect(results.nth(2)).toContainText("Run the application");
  });

  test("should preserve nested headings inside their parent section", async ({
    page,
  }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results.nth(0)).toContainText("Advanced Features");
    await expect(results.nth(0)).toContainText("Live preview");
  });

  test("should preserve code blocks inside split sections", async ({
    page,
  }) => {
    await enterMarkdown(page);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results.nth(1)).toContainText("npm install");
  });

  test("should preserve Markdown formatting inside split sections", async ({
    page,
  }) => {
    const markdown = `# Project

## Features

**Bold feature** and *italic feature*.

## Usage

Use the \`npm run dev\` command.
`;

    await enterMarkdown(page, markdown);
    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results.nth(0)).toContainText("**Bold feature**");
    await expect(results.nth(1)).toContainText("`npm run dev`");
  });

  test("should update results when heading level changes", async ({
    page,
  }) => {
    await enterMarkdown(page);

    await splitByHeading(page, "h1");

    const results = page.getByTestId("split-result");
    await expect(results).toHaveCount(2);

    await splitByHeading(page, "h2");

    await expect(results).toHaveCount(6);
  });

  test("should handle Markdown without the selected heading level", async ({
    page,
  }) => {
    await enterMarkdown(
      page,
      "# Project\n\nPlain description without H2 headings."
    );

    await splitByHeading(page, "h2");

    await expect(page.getByTestId("split-results")).toBeVisible();

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(0);
  });

  test("should handle empty Markdown input", async ({ page }) => {
    await enterMarkdown(page, "");

    const splitButton = page.getByRole("button", {
      name: /split readme|split markdown|split/i,
    });

    await expect(splitButton).toBeDisabled();
  });

  test("should handle consecutive headings", async ({ page }) => {
    await enterMarkdown(
      page,
      "# Project\n\n## Features\n\n## Installation\n\n## Usage"
    );

    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(3);
  });

  test("should handle headings with special characters", async ({ page }) => {
    await enterMarkdown(
      page,
      "# Project\n\n## Features & Benefits\n\n## C++ Support\n\n## API / SDK"
    );

    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(3);
    await expect(results.nth(0)).toContainText("Features & Benefits");
    await expect(results.nth(1)).toContainText("C++ Support");
  });

  test("should not split on heading-like text inside fenced code blocks", async ({
    page,
  }) => {
    await enterMarkdown(
      page,
      "# Project\n\n## Features\n\n```markdown\n## This is code, not a section\n```\n\n## Usage\n\nRun the application."
    );

    await splitByHeading(page, "h2");

    const results = page.getByTestId("split-result");

    await expect(results).toHaveCount(2);
    await expect(results.nth(0)).toContainText(
      "## This is code, not a section"
    );
  });

  test("should provide accessible heading-level controls", async ({
    page,
  }) => {
    const headingOption = page.getByLabel(
      /split by heading|heading level/i
    );

    await expect(headingOption).toBeVisible();
    await expect(headingOption).toHaveAccessibleName(/\S+/);
  });
});