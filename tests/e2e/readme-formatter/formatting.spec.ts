
import { test, expect } from "@playwright/test";

const FORMATTER_PAGE = "/tools/readme-formatter";

test.describe("README Formatter - Formatting", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FORMATTER_PAGE);
  });

  async function formatMarkdown(page: import("@playwright/test").Page, markdown: string) {
    const editor = page.getByTestId("markdown-editor");

    await editor.fill(markdown);

    const formatButton = page.getByRole("button", {
      name: /format|format markdown/i,
    });

    if (await formatButton.count()) {
      await formatButton.click();
    }

    return page.getByTestId("formatted-output");
  }

  test("should display the Markdown editor and formatted output", async ({
    page,
  }) => {
    await expect(page.getByTestId("markdown-editor")).toBeVisible();
    await expect(page.getByTestId("formatted-output")).toBeVisible();
  });

  test("should format Markdown headings correctly", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "#    ReadmeKit\n\n##    Features\n\n###   Installation"
    );

    await expect(output).toContainText("# ReadmeKit");
    await expect(output).toContainText("## Features");
    await expect(output).toContainText("### Installation");
  });

  test("should preserve heading hierarchy", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "# Project\n\n### Subsection\n\n## Section"
    );

    const content = await output.innerText();

    const projectIndex = content.indexOf("# Project");
    const subsectionIndex = content.indexOf("### Subsection");
    const sectionIndex = content.indexOf("## Section");

    expect(projectIndex).toBeGreaterThanOrEqual(0);
    expect(subsectionIndex).toBeGreaterThan(projectIndex);
    expect(sectionIndex).toBeGreaterThan(subsectionIndex);
  });

  test("should clean up excessive blank lines", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "# ReadmeKit\n\n\n\n\nA README toolkit."
    );

    const content = await output.innerText();

    expect(content).not.toMatch(/\n{3,}/);
  });

  test("should normalize paragraph spacing", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "First paragraph.\nSecond line.\n\n\nThird paragraph."
    );

    await expect(output).toContainText("First paragraph.");
    await expect(output).toContainText("Third paragraph.");
  });

  test("should preserve unordered lists", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "# Features\n\n- Feature One\n- Feature Two\n- Feature Three"
    );

    const content = await output.innerText();

    expect(content).toContain("- Feature One");
    expect(content).toContain("- Feature Two");
    expect(content).toContain("- Feature Three");
  });

  test("should preserve ordered lists", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "1. Install dependencies\n2. Configure project\n3. Run application"
    );

    const content = await output.innerText();

    expect(content).toContain("Install dependencies");
    expect(content).toContain("Configure project");
    expect(content).toContain("Run application");
  });

  test("should preserve nested list structure", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "- Frontend\n  - React\n  - Tailwind CSS\n- Backend\n  - Node.js"
    );

    const content = await output.innerText();

    expect(content).toContain("React");
    expect(content).toContain("Tailwind CSS");
    expect(content).toContain("Node.js");
  });

  test("should preserve bold and italic formatting", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "**Bold text** and *italic text* and ~~strikethrough~~"
    );

    const content = await output.innerText();

    expect(content).toContain("**Bold text**");
    expect(content).toContain("*italic text*");
    expect(content).toContain("~~strikethrough~~");
  });

  test("should preserve inline code formatting", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "Run the `npm install` command."
    );

    await expect(output).toContainText("`npm install`");
  });

  test("should preserve fenced code blocks", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "```javascript\nconst app = 'ReadmeKit';\nconsole.log(app);\n```"
    );

    const content = await output.innerText();

    expect(content).toContain("```");
    expect(content).toContain("const app = 'ReadmeKit';");
    expect(content).toContain("console.log(app);");
  });

  test("should preserve code block language identifiers", async ({
    page,
  }) => {
    const output = await formatMarkdown(
      page,
      "```typescript\nconst project: string = 'ReadmeKit';\n```"
    );

    await expect(output).toContainText("```typescript");
  });

  test("should preserve Markdown links", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "[GitHub](https://github.com)"
    );

    await expect(output).toContainText(
      "[GitHub](https://github.com)"
    );
  });

  test("should preserve images and their alternative text", async ({
    page,
  }) => {
    const output = await formatMarkdown(
      page,
      "![ReadmeKit Logo](https://example.com/logo.png)"
    );

    const content = await output.innerText();

    expect(content).toContain("ReadmeKit Logo");
    expect(content).toContain("https://example.com/logo.png");
  });

  test("should preserve blockquotes", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "> ReadmeKit processes files locally in your browser."
    );

    await expect(output).toContainText(
      "> ReadmeKit processes files locally in your browser."
    );
  });

  test("should preserve GitHub Flavored Markdown tables", async ({
    page,
  }) => {
    const output = await formatMarkdown(
      page,
      "| Feature | Status |\n| --- | --- |\n| Markdown | Available |\n| Privacy | Local processing |"
    );

    const content = await output.innerText();

    expect(content).toContain("| Feature | Status |");
    expect(content).toContain("| Markdown | Available |");
    expect(content).toContain("| Privacy | Local processing |");
  });

  test("should preserve task lists", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "- [x] Create README\n- [ ] Add documentation"
    );

    const content = await output.innerText();

    expect(content).toContain("[x]");
    expect(content).toContain("[ ]");
  });

  test("should preserve horizontal rules", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "First section.\n\n---\n\nSecond section."
    );

    await expect(output).toContainText("---");
  });

  test("should handle empty Markdown input", async ({ page }) => {
    const output = await formatMarkdown(page, "");

    await expect(output).toBeVisible();
  });

  test("should handle whitespace-only Markdown input", async ({ page }) => {
    const output = await formatMarkdown(page, "     \n\n    ");

    const content = await output.innerText();

    expect(content.trim()).toBe("");
  });

  test("should handle malformed Markdown without crashing", async ({
    page,
  }) => {
    const output = await formatMarkdown(
      page,
      "# Unclosed heading\n\n```javascript\nconst value = 'test';"
    );

    await expect(output).toBeVisible();
    await expect(page.locator("body")).toBeVisible();
  });

  test("should not introduce undefined or null values", async ({ page }) => {
    const output = await formatMarkdown(
      page,
      "# ReadmeKit\n\nA privacy-first README toolkit."
    );

    const content = await output.innerText();

    expect(content).not.toMatch(/\bundefined\b/);
    expect(content).not.toMatch(/\bnull\b/);
  });

  test("should update formatted output after editing the input", async ({
    page,
  }) => {
    const editor = page.getByTestId("markdown-editor");
    const output = page.getByTestId("formatted-output");

    await editor.fill("# First Project");

    const formatButton = page.getByRole("button", {
      name: /format|format markdown/i,
    });

    if (await formatButton.count()) {
      await formatButton.click();
    }

    await expect(output).toContainText("First Project");

    await editor.fill("# Updated Project");

    if (await formatButton.count()) {
      await formatButton.click();
    }

    await expect(output).toContainText("Updated Project");
    await expect(output).not.toContainText("First Project");
  });
});
