
import { vi } from "vitest";

import {
  setupDownloadMocks,
  resetDownloadMocks,
  restoreDownloadMocks,
} from "../browser/download.mock";

import {
  setupIndexedDBMock,
  resetIndexedDBMock,
  restoreIndexedDBMock,
} from "../browser/indexed-db.mock";

import {
  setupWorkerMock,
  resetWorkerMock,
  restoreWorkerMock,
  mockWorkers,
} from "../browser/worker.mock";

import {
  createMockFile,
  createMockFileList,
  createMockFileReader,
  type MockFileOptions,
} from "../browser/file.mock";

// ======================================================
// LOCAL STORAGE HANDLERS
// ======================================================

/**
 * Setup a clean localStorage environment.
 */
export function setupLocalStorageHandler(): void {
  localStorage.clear();
}

/**
 * Reset localStorage between tests.
 */
export function resetLocalStorageHandler(): void {
  localStorage.clear();
}

/**
 * Restore localStorage test state.
 */
export function restoreLocalStorageHandler(): void {
  localStorage.clear();
}

// ======================================================
// FILE HANDLERS
// ======================================================

/**
 * Create a mock file for browser tests.
 */
export function createBrowserFile(
  options: MockFileOptions = {}
): File {
  return createMockFile(options);
}

/**
 * Create a mock FileList for file input tests.
 */
export function createBrowserFileList(
  files: File[]
): FileList {
  return createMockFileList(files);
}

/**
 * Create a mock FileReader instance.
 */
export function createBrowserFileReader() {
  return createMockFileReader();
}

// ======================================================
// DOWNLOAD HANDLERS
// ======================================================

/**
 * Setup browser download APIs.
 */
export function setupBrowserDownloadHandler() {
  return setupDownloadMocks();
}

/**
 * Reset download mock history.
 */
export function resetBrowserDownloadHandler(): void {
  resetDownloadMocks();
}

/**
 * Restore download API mocks.
 */
export function restoreBrowserDownloadHandler(): void {
  restoreDownloadMocks();
}

// ======================================================
// INDEXEDDB HANDLERS
// ======================================================

/**
 * Setup IndexedDB browser mock.
 */
export function setupBrowserIndexedDBHandler() {
  return setupIndexedDBMock();
}

/**
 * Reset IndexedDB browser mock.
 */
export function resetBrowserIndexedDBHandler() {
  return resetIndexedDBMock();
}

/**
 * Restore IndexedDB browser mock.
 */
export function restoreBrowserIndexedDBHandler(): void {
  restoreIndexedDBMock();
}

// ======================================================
// WEB WORKER HANDLERS
// ======================================================

/**
 * Setup Web Worker browser mock.
 */
export function setupBrowserWorkerHandler(): void {
  setupWorkerMock();
}

/**
 * Reset Web Worker mock instances.
 */
export function resetBrowserWorkerHandler(): void {
  resetWorkerMock();
}

/**
 * Restore Web Worker browser mock.
 */
export function restoreBrowserWorkerHandler(): void {
  restoreWorkerMock();
}

/**
 * Get all currently created mock workers.
 */
export function getBrowserMockWorkers() {
  return mockWorkers;
}

// ======================================================
// COMPLETE BROWSER ENVIRONMENT
// ======================================================

/**
 * Setup all browser mocks.
 */
export function setupBrowserHandlers() {
  setupLocalStorageHandler();

  const downloads = setupBrowserDownloadHandler();

  const indexedDB = setupBrowserIndexedDBHandler();

  setupBrowserWorkerHandler();

  return {
    downloads,
    indexedDB,
    workers: mockWorkers,
  };
}

/**
 * Reset browser mocks between tests.
 */
export function resetBrowserHandlers(): void {
  resetLocalStorageHandler();

  resetDownloadMocks();

  resetWorkerMock();

  resetIndexedDBMock();
}

/**
 * Restore browser mocks after tests.
 */
export function restoreBrowserHandlers(): void {
  restoreLocalStorageHandler();

  restoreDownloadMocks();

  restoreWorkerMock();

  restoreIndexedDBMock();

  vi.restoreAllMocks();
  vi.unstubAllGlobals();
}
