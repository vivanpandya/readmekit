
export interface LocalStorageOptions {
  prefix?: string;
  serialize?: boolean;
}

export interface StorageEntry<T = unknown> {
  key: string;
  value: T;
  updatedAt: number;
}

const DEFAULT_PREFIX = "readmekit";

const DEFAULT_OPTIONS: Required<LocalStorageOptions> = {
  prefix: DEFAULT_PREFIX,
  serialize: true,
};

/**
 * Check whether localStorage is available.
 */
export function isLocalStorageSupported(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const testKey = "__readmekit_storage_test__";

    window.localStorage.setItem(testKey, "test");
    window.localStorage.removeItem(testKey);

    return true;
  } catch {
    return false;
  }
}

/**
 * Generate a prefixed storage key.
 */
function createStorageKey(
  key: string,
  prefix: string
): string {
  const normalizedKey = key.trim();

  if (!normalizedKey) {
    throw new Error("Storage key cannot be empty.");
  }

  return `${prefix}:${normalizedKey}`;
}

/**
 * Resolve storage options.
 */
function resolveOptions(
  options: LocalStorageOptions = {}
): Required<LocalStorageOptions> {
  return {
    ...DEFAULT_OPTIONS,
    ...options,
  };
}

/**
 * Save a value to localStorage.
 */
export function setStorageItem<T>(
  key: string,
  value: T,
  options: LocalStorageOptions = {}
): boolean {
  if (!isLocalStorageSupported()) {
    return false;
  }

  const settings = resolveOptions(options);
  const storageKey = createStorageKey(
    key,
    settings.prefix
  );

  try {
    const serializedValue = settings.serialize
      ? JSON.stringify(value)
      : String(value);

    window.localStorage.setItem(
      storageKey,
      serializedValue
    );

    return true;
  } catch (error) {
    console.error("Unable to save local storage item:", error);
    return false;
  }
}

/**
 * Retrieve a value from localStorage.
 */
export function getStorageItem<T>(
  key: string,
  fallback: T,
  options: LocalStorageOptions = {}
): T {
  if (!isLocalStorageSupported()) {
    return fallback;
  }

  const settings = resolveOptions(options);
  const storageKey = createStorageKey(
    key,
    settings.prefix
  );

  try {
    const storedValue = window.localStorage.getItem(
      storageKey
    );

    if (storedValue === null) {
      return fallback;
    }

    if (!settings.serialize) {
      return storedValue as T;
    }

    return JSON.parse(storedValue) as T;
  } catch {
    return fallback;
  }
}

/**
 * Remove a specific localStorage item.
 */
export function removeStorageItem(
  key: string,
  options: LocalStorageOptions = {}
): boolean {
  if (!isLocalStorageSupported()) {
    return false;
  }

  const settings = resolveOptions(options);
  const storageKey = createStorageKey(
    key,
    settings.prefix
  );

  try {
    window.localStorage.removeItem(storageKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check whether a storage item exists.
 */
export function hasStorageItem(
  key: string,
  options: LocalStorageOptions = {}
): boolean {
  if (!isLocalStorageSupported()) {
    return false;
  }

  const settings = resolveOptions(options);
  const storageKey = createStorageKey(
    key,
    settings.prefix
  );

  return window.localStorage.getItem(storageKey) !== null;
}

/**
 * Retrieve all keys belonging to the application prefix.
 */
export function getStorageKeys(
  options: LocalStorageOptions = {}
): string[] {
  if (!isLocalStorageSupported()) {
    return [];
  }

  const settings = resolveOptions(options);
  const keys: string[] = [];
  const prefix = `${settings.prefix}:`;

  try {
    for (let index = 0; index < window.localStorage.length; index++) {
      const key = window.localStorage.key(index);

      if (key?.startsWith(prefix)) {
        keys.push(key.slice(prefix.length));
      }
    }

    return keys;
  } catch {
    return [];
  }
}

/**
 * Clear only application-specific localStorage items.
 */
export function clearStorage(
  options: LocalStorageOptions = {}
): boolean {
  if (!isLocalStorageSupported()) {
    return false;
  }

  const settings = resolveOptions(options);
  const keys = getStorageKeys(settings);

  try {
    for (const key of keys) {
      window.localStorage.removeItem(
        createStorageKey(key, settings.prefix)
      );
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Update an existing stored object.
 */
export function updateStorageItem<T extends Record<string, unknown>>(
  key: string,
  updates: Partial<T>,
  options: LocalStorageOptions = {}
): T | null {
  const currentValue = getStorageItem<T | null>(
    key,
    null,
    options
  );

  if (
    currentValue === null ||
    typeof currentValue !== "object" ||
    Array.isArray(currentValue)
  ) {
    return null;
  }

  const updatedValue = {
    ...currentValue,
    ...updates,
  };

  const saved = setStorageItem(
    key,
    updatedValue,
    options
  );

  return saved ? updatedValue : null;
}

/**
 * Get the approximate storage size used by application keys.
 */
export function getStorageSize(
  options: LocalStorageOptions = {}
): number {
  if (!isLocalStorageSupported()) {
    return 0;
  }

  const settings = resolveOptions(options);
  const keys = getStorageKeys(settings);

  let totalSize = 0;

  try {
    for (const key of keys) {
      const storageKey = createStorageKey(
        key,
        settings.prefix
      );

      const value = window.localStorage.getItem(storageKey);

      if (value !== null) {
        totalSize += (storageKey.length + value.length) * 2;
      }
    }

    return totalSize;
  } catch {
    return totalSize;
  }
}

/**
 * Subscribe to localStorage changes.
 */
export function subscribeToStorage(
  callback: (event: StorageEvent) => void,
  key?: string,
  options: LocalStorageOptions = {}
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const settings = resolveOptions(options);
  const expectedKey = key
    ? createStorageKey(key, settings.prefix)
    : null;

  const handler = (event: StorageEvent) => {
    if (
      event.storageArea !== window.localStorage
    ) {
      return;
    }

    if (expectedKey && event.key !== expectedKey) {
      return;
    }

    if (
      !expectedKey &&
      event.key !== null &&
      !event.key.startsWith(`${settings.prefix}:`)
    ) {
      return;
    }

    callback(event);
  };

  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener("storage", handler);
  };
}

/**
 * Save a timestamped storage entry.
 */
export function setStorageEntry<T>(
  key: string,
  value: T,
  options: LocalStorageOptions = {}
): boolean {
  const entry: StorageEntry<T> = {
    key,
    value,
    updatedAt: Date.now(),
  };

  return setStorageItem(key, entry, options);
}

/**
 * Retrieve a timestamped storage entry.
 */
export function getStorageEntry<T>(
  key: string,
  options: LocalStorageOptions = {}
): StorageEntry<T> | null {
  return getStorageItem<StorageEntry<T> | null>(
    key,
    null,
    options
  );
}

/**
 * Get approximate localStorage capacity information.
 */
export async function getStorageEstimate(): Promise<{
  usage: number;
  quota: number;
  usagePercentage: number;
} | null> {
  if (
    typeof navigator === "undefined" ||
    !navigator.storage?.estimate
  ) {
    return null;
  }

  try {
    const estimate = await navigator.storage.estimate();

    const usage = estimate.usage ?? 0;
    const quota = estimate.quota ?? 0;

    return {
      usage,
      quota,
      usagePercentage:
        quota > 0
          ? Number(((usage / quota) * 100).toFixed(2))
          : 0,
    };
  } catch {
    return null;
  }
}

const localStorageUtils = {
  isLocalStorageSupported,
  setStorageItem,
  getStorageItem,
  removeStorageItem,
  hasStorageItem,
  getStorageKeys,
  clearStorage,
  updateStorageItem,
  getStorageSize,
  subscribeToStorage,
  setStorageEntry,
  getStorageEntry,
  getStorageEstimate,
};

export default localStorageUtils;
