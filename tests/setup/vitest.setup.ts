
import { afterEach, vi } from "vitest";

/**
 * Global test setup for ReadmeKit.
 *
 * This file is executed before each test file.
 */

// Restore mocks and reset test environment after every test.
afterEach(() => {
  // Restore original implementations of mocked functions.
  vi.restoreAllMocks();

  // Clear mock call history.
  vi.clearAllMocks();

  // Restore real timers if fake timers were used.
  vi.useRealTimers();

  // Remove global stubs.
  vi.unstubAllGlobals();

  // Restore environment variable stubs.
  vi.unstubAllEnvs();
});
