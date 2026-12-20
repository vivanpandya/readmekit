
import React, { type ReactElement, type ReactNode } from "react";
import {
  render as rtlRender,
  screen,
  within,
  waitFor,
  cleanup,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * Custom provider options.
 */
export interface CustomRenderOptions
  extends Omit<RenderOptions, "wrapper"> {
  /**
   * Add application providers when needed.
   */
  wrapper?: React.ComponentType<{ children: ReactNode }>;
}

/**
 * Renders a React component with optional providers.
 */
export function render(
  ui: ReactElement,
  options: CustomRenderOptions = {}
): RenderResult {
  const { wrapper: Wrapper, ...renderOptions } = options;

  if (Wrapper) {
    return rtlRender(ui, {
      wrapper: Wrapper,
      ...renderOptions,
    });
  }

  return rtlRender(ui, renderOptions);
}

/**
 * Renders a component and returns a user-event instance.
 */
export function renderWithUser(
  ui: ReactElement,
  options: CustomRenderOptions = {}
): RenderResult & { user: ReturnType<typeof userEvent.setup> } {
  const user = userEvent.setup();
  const result = render(ui, options);

  return {
    ...result,
    user,
  };
}

/**
 * Creates a user-event instance.
 */
export function createUser() {
  return userEvent.setup();
}

/**
 * Finds an element by its accessible role.
 */
export function getByRole(
  role: Parameters<typeof screen.getByRole>[0],
  options?: Parameters<typeof screen.getByRole>[1]
) {
  return screen.getByRole(role, options);
}

/**
 * Finds an element by its accessible label.
 */
export function getByLabelText(
  text: Parameters<typeof screen.getByLabelText>[0],
  options?: Parameters<typeof screen.getByLabelText>[1]
) {
  return screen.getByLabelText(text, options);
}

/**
 * Finds an element by its visible text.
 */
export function getByText(
  text: Parameters<typeof screen.getByText>[0],
  options?: Parameters<typeof screen.getByText>[1]
) {
  return screen.getByText(text, options);
}

/**
 * Finds an element by its test ID.
 */
export function getByTestId(testId: string) {
  return screen.getByTestId(testId);
}

/**
 * Finds an element asynchronously by its role.
 */
export async function findByRole(
  role: Parameters<typeof screen.findByRole>[0],
  options?: Parameters<typeof screen.findByRole>[1]
) {
  return screen.findByRole(role, options);
}

/**
 * Queries an element without throwing when it is missing.
 */
export function queryByRole(
  role: Parameters<typeof screen.queryByRole>[0],
  options?: Parameters<typeof screen.queryByRole>[1]
) {
  return screen.queryByRole(role, options);
}

/**
 * Scopes queries to a specific container.
 */
export function getWithin(element: HTMLElement) {
  return within(element);
}

/**
 * Waits for an asynchronous UI update.
 */
export async function waitForUI(
  callback: () => void | Promise<void>,
  timeout = 5000
): Promise<void> {
  await waitFor(callback, { timeout });
}

/**
 * Fills an input using user-event.
 */
export async function fillInput(
  element: HTMLElement,
  value: string
): Promise<void> {
  await userEvent.clear(element);
  await userEvent.type(element, value);
}

/**
 * Selects a file using a file input.
 */
export async function uploadFile(
  input: HTMLInputElement,
  file: File
): Promise<void> {
  await userEvent.upload(input, file);
}

/**
 * Creates a browser File object for testing.
 */
export function createMockFile(
  name: string,
  content: string,
  type = "text/plain"
): File {
  return new File([content], name, { type });
}

/**
 * Creates a mock Markdown file.
 */
export function createMockMarkdownFile(
  content = "# Sample README\n\nThis is a test README."
): File {
  return createMockFile("README.md", content, "text/markdown");
}

/**
 * Creates a mock JSON file.
 */
export function createMockJsonFile(
  data: unknown = { name: "ReadmeKit", version: "1.0.0" }
): File {
  return createMockFile(
    "sample.json",
    JSON.stringify(data, null, 2),
    "application/json"
  );
}

/**
 * Creates a mock CSV file.
 */
export function createMockCsvFile(
  content = "Name,Role\nVivan,Developer"
): File {
  return createMockFile("sample.csv", content, "text/csv");
}

/**
 * Creates a mock DOCX file.
 *
 * Note: This creates a File object with the correct MIME type,
 * but does not generate a valid DOCX archive.
 */
export function createMockDocxFile(): File {
  return createMockFile(
    "sample.docx",
    "mock-docx-content",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  );
}

/**
 * Creates a mock ZIP file.
 *
 * Note: This creates a File object with the correct MIME type,
 * but does not generate a valid ZIP archive.
 */
export function createMockZipFile(): File {
  return createMockFile(
    "sample.zip",
    "mock-zip-content",
    "application/zip"
  );
}

/**
 * Creates a mock drag-and-drop event.
 */
export function createMockDropEvent(files: File[]): DragEvent {
  const dataTransfer = new DataTransfer();

  files.forEach((file) => dataTransfer.items.add(file));

  return new DragEvent("drop", {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });
}

/**
 * Dispatches a custom event on an element.
 */
export function dispatchCustomEvent(
  element: HTMLElement,
  eventName: string,
  detail?: unknown
): void {
  element.dispatchEvent(
    new CustomEvent(eventName, {
      bubbles: true,
      cancelable: true,
      detail,
    })
  );
}

/**
 * Cleans up the React Testing Library DOM.
 */
export function cleanupRenderedComponents(): void {
  cleanup();
}

/**
 * Re-export commonly used testing utilities.
 */
export {
  screen,
  within,
  waitFor,
  cleanup,
  userEvent,
};
