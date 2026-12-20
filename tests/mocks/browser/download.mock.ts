
import { vi } from "vitest";

/**
 * Mock browser download APIs.
 *
 * Covers:
 * - URL.createObjectURL()
 * - URL.revokeObjectURL()
 * - HTMLAnchorElement.click()
 */

export const mockCreateObjectURL = vi.fn(
  (_blob: Blob | MediaSource): string => {
    return "blob:mock-download-url";
  }
);

export const mockRevokeObjectURL = vi.fn(
  (_url: string): void => {}
);

export const mockAnchorClick = vi.fn(
  function (this: HTMLAnchorElement): void {}
);

/**
 * Install browser download mocks.
 */
export function setupDownloadMocks() {
  class MockURL extends URL {
    static createObjectURL = mockCreateObjectURL;
    static revokeObjectURL = mockRevokeObjectURL;
  }

  vi.stubGlobal("URL", MockURL);

  vi.spyOn(
    HTMLAnchorElement.prototype,
    "click"
  ).mockImplementation(mockAnchorClick);

  return {
    createObjectURL: mockCreateObjectURL,
    revokeObjectURL: mockRevokeObjectURL,
    anchorClick: mockAnchorClick,
  };
}

/**
 * Reset download mock call history.
 */
export function resetDownloadMocks(): void {
  mockCreateObjectURL.mockClear();
  mockRevokeObjectURL.mockClear();
  mockAnchorClick.mockClear();
}

/**
 * Restore browser download mocks.
 */
export function restoreDownloadMocks(): void {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
}
