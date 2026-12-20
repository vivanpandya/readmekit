
/**
 * ReadmeKit - Test Environment Configuration
 *
 * Centralized constants and settings shared across test files.
 */

// ==========================================
// Environment Configuration
// ==========================================

export const TEST_ENVIRONMENT = {
  name: "ReadmeKit Test Environment",
  runtime: "node",
  locale: "en-US",
  timezone: "UTC",
} as const;

// ==========================================
// Test Timeouts
// ==========================================

export const TEST_TIMEOUTS = {
  default: 10_000,
  async: 15_000,
  worker: 20_000,
  fileProcessing: 30_000,
  integration: 30_000,
  e2e: 60_000,
} as const;

// ==========================================
// Test Directory Paths
// ==========================================

export const TEST_PATHS = {
  root: "tests",
  unit: "tests/unit",
  integration: "tests/integration",
  e2e: "tests/e2e",
  accessibility: "tests/accessibility",
  fixtures: "tests/fixtures",
  mocks: "tests/mocks",
  helpers: "tests/helpers",
  setup: "tests/setup",
} as const;

// ==========================================
// Fixture Paths
// ==========================================

export const TEST_FIXTURES = {
  docx: {
    directory: "tests/fixtures/docx",
    sample: "tests/fixtures/docx/sample.docx",
    sampleWithImages: "tests/fixtures/docx/sample-with-images.docx",
  },

  markdown: {
    directory: "tests/fixtures/markdown",
    basic: "tests/fixtures/markdown/basic.md",
    complex: "tests/fixtures/markdown/complex.md",
    tables: "tests/fixtures/markdown/tables.md",
    codeBlocks: "tests/fixtures/markdown/code-blocks.md",
    headings: "tests/fixtures/markdown/headings.md",
    largeReadme: "tests/fixtures/markdown/large-readme.md",
  },

  csv: {
    directory: "tests/fixtures/csv",
    sample: "tests/fixtures/csv/sample.csv",
    sampleTsv: "tests/fixtures/csv/sample.tsv",
  },

  json: {
    directory: "tests/fixtures/json",
    workspace: "tests/fixtures/json/sample-workspace.json",
  },
} as const;

// ==========================================
// File Testing Limits
// ==========================================

export const TEST_FILE_LIMITS = {
  maxDocxSizeMB: 20,
  maxMarkdownSizeMB: 10,
  maxImageSizeMB: 10,
  maxZipSizeMB: 50,
} as const;

// ==========================================
// Test Data Configuration
// ==========================================

export const TEST_DATA = {
  defaultProjectName: "Test Project",
  defaultDescription: "A sample project for testing.",
  defaultFileName: "README.md",
  defaultWorkspaceName: "Test Workspace",
  defaultMarkdown: "# Test Project\n\nSample Markdown content.",
} as const;

// ==========================================
// Test Environment Helpers
// ==========================================

export function isNodeTestEnvironment(): boolean {
  return typeof process !== "undefined" && process.versions?.node !== undefined;
}

export function isBrowserTestEnvironment(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof document !== "undefined"
  );
}

export function getTestEnvironmentName(): string {
  if (isBrowserTestEnvironment()) {
    return "browser";
  }

  if (isNodeTestEnvironment()) {
    return "node";
  }

  return "unknown";
}
