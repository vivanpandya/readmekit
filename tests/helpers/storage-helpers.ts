
import { expect } from "vitest";

/**
 * Supported browser storage types.
 */
export type StorageType = "localStorage" | "sessionStorage";

/**
 * Storage entry structure.
 */
export interface StorageEntry {
  key: string;
  value: string;
}

/**
 * Storage snapshot structure.
 */
export interface StorageSnapshot {
  entries: StorageEntry[];
}

/**
 * Default namespace for ReadmeKit tests.
 */
export const TEST_STORAGE_PREFIX = "readmekit:test:";

/**
 * Returns the requested browser storage.
 */
export function getStorage(type: StorageType = "localStorage"): Storage {
  if (typeof window === "undefined") {
    throw new Error("Browser storage is not available in this environment.");
  }

  return window[type];
}

/**
 * Creates a namespaced storage key.
 */
export function createStorageKey(key: string): string {
  return `${TEST_STORAGE_PREFIX}${key}`;
}

/**
 * Stores a string value.
 */
export function setStorageItem(
  key: string,
  value: string,
  type: StorageType = "localStorage"
): void {
  getStorage(type).setItem(createStorageKey(key), value);
}

/**
 * Reads a string value.
 */
export function getStorageItem(
  key: string,
  type: StorageType = "localStorage"
): string | null {
  return getStorage(type).getItem(createStorageKey(key));
}

/**
 * Removes a namespaced storage entry.
 */
export function removeStorageItem(
  key: string,
  type: StorageType = "localStorage"
): void {
  getStorage(type).removeItem(createStorageKey(key));
}

/**
 * Checks whether a namespaced storage key exists.
 */
export function hasStorageItem(
  key: string,
  type: StorageType = "localStorage"
): boolean {
  return getStorage(type).getItem(createStorageKey(key)) !== null;
}

/**
 * Stores a JSON-serializable value.
 */
export function setStorageJSON<T>(
  key: string,
  value: T,
  type: StorageType = "localStorage"
): void {
  const serializedValue = JSON.stringify(value);

  if (serializedValue === undefined) {
    throw new Error("The supplied value cannot be serialized to JSON.");
  }

  setStorageItem(key, serializedValue, type);
}

/**
 * Reads and parses a JSON storage value.
 */
export function getStorageJSON<T>(
  key: string,
  type: StorageType = "localStorage"
): T | null {
  const value = getStorageItem(key, type);

  if (value === null) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error(`Invalid JSON stored under key "${key}".`);
  }
}

/**
 * Returns all entries belonging to the test namespace.
 */
export function getTestStorageEntries(
  type: StorageType = "localStorage"
): StorageEntry[] {
  const storage = getStorage(type);
  const entries: StorageEntry[] = [];

  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);

    if (key?.startsWith(TEST_STORAGE_PREFIX)) {
      const value = storage.getItem(key);

      if (value !== null) {
        entries.push({ key, value });
      }
    }
  }

  return entries;
}

/**
 * Removes only entries belonging to the test namespace.
 * Application and unrelated browser storage are preserved.
 */
export function clearTestStorage(
  type: StorageType = "localStorage"
): void {
  const storage = getStorage(type);
  const keys: string[] = [];

  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);

    if (key?.startsWith(TEST_STORAGE_PREFIX)) {
      keys.push(key);
    }
  }

  keys.forEach((key) => storage.removeItem(key));
}

/**
 * Clears test entries from both browser storage areas.
 */
export function clearAllTestStorage(): void {
  clearTestStorage("localStorage");
  clearTestStorage("sessionStorage");
}

/**
 * Captures the current test storage entries.
 */
export function createStorageSnapshot(
  type: StorageType = "localStorage"
): StorageSnapshot {
  return {
    entries: getTestStorageEntries(type),
  };
}

/**
 * Restores a previously captured test storage snapshot.
 */
export function restoreStorageSnapshot(
  snapshot: StorageSnapshot,
  type: StorageType = "localStorage"
): void {
  clearTestStorage(type);

  const storage = getStorage(type);

  snapshot.entries.forEach(({ key, value }) => {
    if (!key.startsWith(TEST_STORAGE_PREFIX)) {
      throw new Error(`Cannot restore non-test storage key "${key}".`);
    }

    storage.setItem(key, value);
  });
}

/**
 * Seeds multiple namespaced storage entries.
 */
export function seedStorage(
  entries: Record<string, string>,
  type: StorageType = "localStorage"
): void {
  Object.entries(entries).forEach(([key, value]) => {
    setStorageItem(key, value, type);
  });
}

/**
 * Seeds multiple JSON storage entries.
 */
export function seedStorageJSON(
  entries: Record<string, unknown>,
  type: StorageType = "localStorage"
): void {
  Object.entries(entries).forEach(([key, value]) => {
    setStorageJSON(key, value, type);
  });
}

/**
 * Returns the number of test storage entries.
 */
export function getTestStorageCount(
  type: StorageType = "localStorage"
): number {
  return getTestStorageEntries(type).length;
}

/**
 * Validates that a storage entry exists.
 */
export function expectStorageItem(
  key: string,
  expectedValue: string,
  type: StorageType = "localStorage"
): void {
  expect(getStorageItem(key, type)).toBe(expectedValue);
}

/**
 * Validates a JSON storage entry.
 */
export function expectStorageJSON<T>(
  key: string,
  expectedValue: T,
  type: StorageType = "localStorage"
): void {
  expect(getStorageJSON<T>(key, type)).toEqual(expectedValue);
}

/**
 * Validates that a storage entry does not exist.
 */
export function expectStorageItemRemoved(
  key: string,
  type: StorageType = "localStorage"
): void {
  expect(getStorageItem(key, type)).toBeNull();
}

/**
 * Creates a mock Storage implementation.
 */
export function createMockStorage(): Storage {
  const store = new Map<string, string>();

  return {
    get length() {
      return store.size;
    },

    clear() {
      store.clear();
    },

    getItem(key: string) {
      return store.get(String(key)) ?? null;
    },

    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },

    removeItem(key: string) {
      store.delete(String(key));
    },

    setItem(key: string, value: string) {
      store.set(String(key), String(value));
    },
  };
}

/**
 * Temporarily replaces browser storage with a mock.
 * Returns a function that restores the original storage.
 */
export function mockBrowserStorage(
  type: StorageType = "localStorage"
): () => void {
  if (typeof window === "undefined") {
    throw new Error("Browser storage cannot be mocked without a window.");
  }

  const originalStorage = window[type];
  const mockedStorage = createMockStorage();

  Object.defineProperty(window, type, {
    configurable: true,
    value: mockedStorage,
  });

  return () => {
    Object.defineProperty(window, type, {
      configurable: true,
      value: originalStorage,
    });
  };
}
