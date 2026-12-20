
import { IDBFactory } from "fake-indexeddb";
import { vi } from "vitest";

/**
 * Create a fresh IndexedDB instance for testing.
 */
export function createMockIndexedDB(): IDBFactory {
  return new IDBFactory();
}

/**
 * Install the IndexedDB mock globally.
 */
export function setupIndexedDBMock() {
  const mockIndexedDB = createMockIndexedDB();

  vi.stubGlobal("indexedDB", mockIndexedDB);

  return mockIndexedDB;
}

/**
 * Reset IndexedDB by installing a fresh instance.
 *
 * Useful between tests to prevent database data leakage.
 */
export function resetIndexedDBMock(): IDBFactory {
  const mockIndexedDB = createMockIndexedDB();

  vi.stubGlobal("indexedDB", mockIndexedDB);

  return mockIndexedDB;
}

/**
 * Delete a specific test database.
 */
export async function deleteMockDatabase(
  databaseName: string
): Promise<void> {
  const request = indexedDB.deleteDatabase(databaseName);

  await new Promise<void>((resolve, reject) => {
    request.onsuccess = () => resolve();

    request.onerror = () => {
      reject(
        request.error ??
          new Error("Unable to delete mock database.")
      );
    };

    request.onblocked = () => {
      reject(
        new Error("Mock database deletion is blocked.")
      );
    };
  });
}

/**
 * Delete multiple test databases.
 */
export async function clearMockDatabases(
  databaseNames: string[]
): Promise<void> {
  await Promise.all(
    databaseNames.map((name) =>
      deleteMockDatabase(name)
    )
  );
}

/**
 * Restore IndexedDB global mocks.
 */
export function restoreIndexedDBMock(): void {
  vi.unstubAllGlobals();
}
