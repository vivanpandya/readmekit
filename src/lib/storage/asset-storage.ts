export type AssetType = "image" | "document" | "file" | "other";

export interface StoredAsset {
  id: string;
  name: string;
  type: AssetType;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: number;
  updatedAt: number;
  metadata?: Record<string, unknown>;
}

export interface SaveAssetOptions {
  id?: string;
  name?: string;
  type?: AssetType;
  metadata?: Record<string, unknown>;
}

export interface AssetStorageOptions {
  databaseName?: string;
  storeName?: string;
  version?: number;
}

const DEFAULT_DATABASE_NAME = "readmekit-assets";
const DEFAULT_STORE_NAME = "assets";
const DEFAULT_DATABASE_VERSION = 1;

let databasePromise: Promise<IDBDatabase> | null = null;

/**
 * Generate a unique asset ID.
 */
function generateAssetId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `asset-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Detect the asset type from its MIME type.
 */
function detectAssetType(mimeType: string): AssetType {
  if (mimeType.startsWith("image/")) return "image";

  if (
    mimeType === "application/pdf" ||
    mimeType.includes("document") ||
    mimeType.includes("word")
  ) {
    return "document";
  }

  if (mimeType) return "file";

  return "other";
}

/**
 * Open or create the asset database.
 */
function openAssetDatabase(options: AssetStorageOptions = {}): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not supported in this browser."));
  }

  if (databasePromise) {
    return databasePromise;
  }

  const databaseName = options.databaseName ?? DEFAULT_DATABASE_NAME;

  const storeName = options.storeName ?? DEFAULT_STORE_NAME;

  const version = options.version ?? DEFAULT_DATABASE_VERSION;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, version);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(storeName)) {
        const store = database.createObjectStore(storeName, {
          keyPath: "id",
        });

        store.createIndex("name", "name", {
          unique: false,
        });

        store.createIndex("type", "type", {
          unique: false,
        });

        store.createIndex("createdAt", "createdAt", {
          unique: false,
        });
      }
    };

    request.onsuccess = () => {
      const database = request.result;

      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };

      resolve(database);
    };

    request.onerror = () => {
      databasePromise = null;

      reject(request.error ?? new Error("Unable to open asset database."));
    };

    request.onblocked = () => {
      databasePromise = null;

      reject(new Error("Asset database upgrade is blocked."));
    };
  });

  return databasePromise;
}

/**
 * Get an object store transaction.
 */
async function getObjectStore(
  mode: IDBTransactionMode,
  options: AssetStorageOptions = {}
): Promise<IDBObjectStore> {
  const database = await openAssetDatabase(options);

  const storeName = options.storeName ?? DEFAULT_STORE_NAME;

  return database.transaction(storeName, mode).objectStore(storeName);
}

/**
 * Save a Blob or File as a persistent asset.
 */
export async function saveAsset(
  blob: Blob,
  options: SaveAssetOptions = {},
  storageOptions: AssetStorageOptions = {}
): Promise<StoredAsset> {
  if (!(blob instanceof Blob)) {
    throw new Error("A valid Blob or File is required.");
  }

  const now = Date.now();

  const asset: StoredAsset = {
    id: options.id ?? generateAssetId(),
    name:
      options.name ??
      (typeof File !== "undefined" && blob instanceof File ? blob.name : "untitled-asset"),
    type: options.type ?? detectAssetType(blob.type),
    mimeType: blob.type || "application/octet-stream",
    size: blob.size,
    blob,
    createdAt: now,
    updatedAt: now,
    metadata: options.metadata,
  };

  const store = await getObjectStore("readwrite", storageOptions);

  return new Promise((resolve, reject) => {
    const request = store.put(asset);

    request.onsuccess = () => resolve(asset);

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to save asset."));
    };
  });
}

/**
 * Retrieve an asset by its ID.
 */
export async function getAsset(
  id: string,
  options: AssetStorageOptions = {}
): Promise<StoredAsset | null> {
  const store = await getObjectStore("readonly", options);

  return new Promise((resolve, reject) => {
    const request = store.get(id);

    request.onsuccess = () => {
      resolve((request.result as StoredAsset | undefined) ?? null);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to retrieve asset."));
    };
  });
}

/**
 * Retrieve all stored assets.
 */
export async function getAllAssets(options: AssetStorageOptions = {}): Promise<StoredAsset[]> {
  const store = await getObjectStore("readonly", options);

  return new Promise((resolve, reject) => {
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result as StoredAsset[]);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to retrieve assets."));
    };
  });
}

/**
 * Retrieve assets by their type.
 */
export async function getAssetsByType(
  type: AssetType,
  options: AssetStorageOptions = {}
): Promise<StoredAsset[]> {
  const store = await getObjectStore("readonly", options);

  return new Promise((resolve, reject) => {
    const request = store.index("type").getAll(type);

    request.onsuccess = () => {
      resolve(request.result as StoredAsset[]);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to filter assets."));
    };
  });
}

/**
 * Delete an asset by its ID.
 */
export async function deleteAsset(id: string, options: AssetStorageOptions = {}): Promise<void> {
  const store = await getObjectStore("readwrite", options);

  return new Promise((resolve, reject) => {
    const request = store.delete(id);

    request.onsuccess = () => resolve();

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to delete asset."));
    };
  });
}

/**
 * Check whether an asset exists.
 */
export async function assetExists(id: string, options: AssetStorageOptions = {}): Promise<boolean> {
  const store = await getObjectStore("readonly", options);

  return new Promise((resolve, reject) => {
    const request = store.getKey(id);

    request.onsuccess = () => {
      resolve(request.result !== undefined);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to check asset."));
    };
  });
}

/**
 * Delete all stored assets.
 */
export async function clearAssets(options: AssetStorageOptions = {}): Promise<void> {
  const store = await getObjectStore("readwrite", options);

  return new Promise((resolve, reject) => {
    const request = store.clear();

    request.onsuccess = () => resolve();

    request.onerror = () => {
      reject(request.error ?? new Error("Unable to clear assets."));
    };
  });
}

/**
 * Create a temporary object URL for an asset.
 */
export function createAssetURL(asset: StoredAsset | Blob): string {
  if (typeof URL === "undefined" || !URL.createObjectURL) {
    throw new Error("Object URLs are not supported.");
  }

  const blob = asset instanceof Blob ? asset : asset.blob;

  return URL.createObjectURL(blob);
}

/**
 * Revoke a previously created object URL.
 */
export function revokeAssetURL(url: string): void {
  if (typeof URL !== "undefined" && URL.revokeObjectURL) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Get total storage size used by saved assets.
 */
export async function getAssetStorageSize(options: AssetStorageOptions = {}): Promise<number> {
  const assets = await getAllAssets(options);

  return assets.reduce((total, asset) => total + asset.size, 0);
}

/**
 * Close the asset database connection.
 */
export async function closeAssetDatabase(options: AssetStorageOptions = {}): Promise<void> {
  if (!databasePromise) return;

  const database = await openAssetDatabase(options);

  database.close();
  databasePromise = null;
}

const assetStorage = {
  saveAsset,
  getAsset,
  getAllAssets,
  getAssetsByType,
  deleteAsset,
  assetExists,
  clearAssets,
  createAssetURL,
  revokeAssetURL,
  getAssetStorageSize,
  closeAssetDatabase,
};

export default assetStorage;
