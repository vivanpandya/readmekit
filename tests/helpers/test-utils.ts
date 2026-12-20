
import { expect, vi } from "vitest";

/**
 * Common test configuration.
 */
export const TEST_CONFIG = {
  defaultTimeout: 10_000,
  asyncTimeout: 15_000,
  workerTimeout: 20_000,
  fileProcessingTimeout: 30_000,
  integrationTimeout: 30_000,
  e2eTimeout: 60_000,
} as const;

/**
 * Common application routes.
 */
export const TEST_ROUTES = {
  home: "/",
  docxToReadme: "/tools/docx-to-readme",
  splitReadme: "/tools/split-readme",
  readmeBuilder: "/tools/readme-builder",
  tableGenerator: "/tools/table-generator",
  mermaidEditor: "/tools/mermaid-editor",
  readmeFormatter: "/tools/readme-formatter",
} as const;

/**
 * Common test selectors.
 */
export const TEST_SELECTORS = {
  main: "main",
  heading: "h1",
  markdownOutput: '[data-testid="markdown-output"]',
  markdownPreview: '[data-testid="markdown-preview"]',
  markdownEditor: '[data-testid="markdown-editor"]',
  fileInput: 'input[type="file"]',
  downloadButton: '[data-testid="download-button"]',
  errorMessage: '[role="alert"]',
  loadingIndicator: '[role="status"]',
} as const;

/**
 * Common test file names.
 */
export const TEST_FILES = {
  readme: "README.md",
  sampleMarkdown: "sample.md",
  sampleDocx: "sample.docx",
  sampleCsv: "sample.csv",
  sampleJson: "sample.json",
  sampleZip: "sample.zip",
} as const;

/**
 * Common test content.
 */
export const TEST_CONTENT = {
  projectName: "ReadmeKit",
  projectDescription: "A privacy-first README toolkit.",
  markdown: "# ReadmeKit\n\nA README toolkit for developers.",
  heading: "# Installation",
  paragraph: "This is a sample paragraph for testing.",
  codeBlock: "```javascript\nconsole.log('Hello World');\n```",
  link: "[GitHub](https://github.com)",
  table:
    "| Name | Role |\n| --- | --- |\n| Vivan | Developer |",
} as const;

/**
 * Common mock project information.
 */
export const MOCK_PROJECT = {
  name: "ReadmeKit",
  description: "A privacy-first README toolkit.",
  version: "1.0.0",
  author: "Test Developer",
  license: "MIT",
  repository: "https://github.com/example/readmekit",
  technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
  features: [
    "README generation",
    "Markdown formatting",
    "Table generation",
    "Mermaid diagram editing",
  ],
} as const;

/**
 * Creates a deferred promise for async tests.
 */
export function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return {
    promise,
    resolve,
    reject,
  };
}

/**
 * Waits for a specified duration.
 */
export function delay(milliseconds: number): Promise<void> {
  if (milliseconds < 0) {
    throw new Error("Delay must be a non-negative number.");
  }

  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

/**
 * Retries an asynchronous operation.
 */
export async function retryAsync<T>(
  operation: () => Promise<T>,
  options: {
    attempts?: number;
    delayMs?: number;
  } = {}
): Promise<T> {
  const attempts = options.attempts ?? 3;
  const delayMs = options.delayMs ?? 100;

  if (!Number.isInteger(attempts) || attempts < 1) {
    throw new Error("Attempts must be a positive integer.");
  }

  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt < attempts - 1) {
        await delay(delayMs);
      }
    }
  }

  throw lastError;
}

/**
 * Runs an async operation and guarantees cleanup.
 */
export async function withCleanup<T>(
  operation: () => Promise<T>,
  cleanup: () => void | Promise<void>
): Promise<T> {
  try {
    return await operation();
  } finally {
    await cleanup();
  }
}

/**
 * Creates a typed mock function.
 */
export function createMockFunction<
  T extends (...args: never[]) => unknown
>() {
  return vi.fn<T>();
}

/**
 * Creates a mock implementation that resolves with a value.
 */
export function createResolvedMock<T>(value: T) {
  return vi.fn().mockResolvedValue(value);
}

/**
 * Creates a mock implementation that rejects with an error.
 */
export function createRejectedMock(error: Error) {
  return vi.fn().mockRejectedValue(error);
}

/**
 * Creates a mock browser File object.
 */
export function createMockFile(
  name: string,
  content: string,
  type = "text/plain"
): File {
  return new File([content], name, { type });
}

/**
 * Creates a mock ReadmeKit project.
 */
export function createMockProject(
  overrides: Partial<typeof MOCK_PROJECT> = {}
) {
  return {
    ...MOCK_PROJECT,
    ...overrides,
  };
}

/**
 * Creates a mock error.
 */
export function createMockError(
  message = "Something went wrong."
): Error {
  return new Error(message);
}

/**
 * Checks whether a value is a non-empty string.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Checks whether a value is a valid object.
 */
export function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

/**
 * Checks whether a value is a valid JSON string.
 */
export function isValidJSON(value: string): boolean {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Converts an unknown error into a readable message.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "An unknown error occurred.";
}

/**
 * Creates a promise that rejects after a timeout.
 */
export function createTimeoutPromise<T>(
  milliseconds: number,
  message = "Operation timed out."
): Promise<T> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, milliseconds);
  });
}

/**
 * Validates that an async operation completes within a time limit.
 */
export async function expectToCompleteWithin<T>(
  operation: Promise<T>,
  milliseconds: number
): Promise<T> {
  return Promise.race([
    operation,
    createTimeoutPromise<T>(milliseconds),
  ]);
}

/**
 * Asserts that a value is a non-empty string.
 */
export function expectNonEmptyString(value: unknown): void {
  expect(isNonEmptyString(value)).toBe(true);
}

/**
 * Asserts that a value is valid JSON.
 */
export function expectValidJSON(value: string): void {
  expect(isValidJSON(value)).toBe(true);
}

/**
 * Asserts that an operation throws an expected error message.
 */
export async function expectAsyncError(
  operation: () => Promise<unknown>,
  expectedMessage?: string | RegExp
): Promise<void> {
  let caughtError: unknown;

  try {
    await operation();
  } catch (error) {
    caughtError = error;
  }

  expect(caughtError).toBeInstanceOf(Error);

  if (expectedMessage !== undefined) {
    expect(getErrorMessage(caughtError)).toMatch(expectedMessage);
  }
}

/**
 * Creates a sequence of mock values.
 */
export function createMockSequence<T>(values: T[]) {
  let index = 0;

  return () => {
    const value = values[index];

    if (index < values.length - 1) {
      index++;
    }

    return value;
  };
}

/**
 * Creates a mock function that returns sequential values.
 */
export function createSequentialMock<T>(values: T[]) {
  const nextValue = createMockSequence(values);

  return vi.fn(() => nextValue());
}

/**
 * Resets a collection of Vitest mocks.
 */
export function resetMocks(
  ...mocks: Array<ReturnType<typeof vi.fn>>
): void {
  mocks.forEach((mock) => mock.mockReset());
}

/**
 * Restores a collection of Vitest spies.
 */
export function restoreMocks(
  ...mocks: Array<ReturnType<typeof vi.spyOn>>
): void {
  mocks.forEach((mock) => mock.mockRestore());
}
