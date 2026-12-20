
/**
 * ReadmeKit - Test Cleanup Utilities
 *
 * Centralized cleanup functions for test environments.
 */

// ==========================================
// Object URL Management
// ==========================================

const createdObjectURLs = new Set<string>();

/**
 * Create and track an Object URL for testing.
 */
export function createTestObjectURL(blob: Blob): string {
  const url = URL.createObjectURL(blob);

  createdObjectURLs.add(url);

  return url;
}

/**
 * Revoke all Object URLs created during tests.
 */
export function cleanupObjectURLs(): void {
  for (const url of createdObjectURLs) {
    URL.revokeObjectURL(url);
  }

  createdObjectURLs.clear();
}

// ==========================================
// Browser Storage Cleanup
// ==========================================

const TEST_STORAGE_PREFIX = "readmekit:test:";

/**
 * Remove only ReadmeKit test-specific localStorage entries.
 */
export function cleanupLocalStorage(): void {
  if (typeof localStorage === "undefined") return;

  const keysToRemove: string[] = [];

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (key?.startsWith(TEST_STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => {
    localStorage.removeItem(key);
  });
}

/**
 * Remove only ReadmeKit test-specific sessionStorage entries.
 */
export function cleanupSessionStorage(): void {
  if (typeof sessionStorage === "undefined") return;

  const keysToRemove: string[] = [];

  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index);

    if (key?.startsWith(TEST_STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => {
    sessionStorage.removeItem(key);
  });
}

// ==========================================
// DOM Cleanup
// ==========================================

/**
 * Remove temporary test elements from the document.
 */
export function cleanupDOM(): void {
  if (typeof document === "undefined") return;

  document
    .querySelectorAll("[data-testid-cleanup]")
    .forEach((element) => element.remove());

  document.body?.classList.remove("test-active");
}

// ==========================================
// Global Cleanup
// ==========================================

/**
 * Run all synchronous test cleanup operations.
 */
export function cleanupTestEnvironment(): void {
  cleanupObjectURLs();
  cleanupLocalStorage();
  cleanupSessionStorage();
  cleanupDOM();
}

/**
 * Default cleanup export.
 */
const testCleanup = {
  createTestObjectURL,
  cleanupObjectURLs,
  cleanupLocalStorage,
  cleanupSessionStorage,
  cleanupDOM,
  cleanupTestEnvironment,
};

export default testCleanup;
