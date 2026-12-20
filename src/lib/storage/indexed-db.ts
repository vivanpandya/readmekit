
export interface IndexedDBOptions {
  databaseName?: string;
  version?: number;
}

export interface ObjectStoreOptions {
  keyPath?: string | string[];
  autoIncrement?: boolean;
  indexes?: IndexedDBIndexOptions[];
}

export interface IndexedDBIndexOptions {
  name: string;
  keyPath: string | string[];
  unique?: boolean;
  multiEntry?: boolean;
}

export interface IndexedDBRecord {
  id?: IDBValidKey;
  [key: string]: unknown;
}

export interface QueryOptions {
  indexName?: string;
  query?: IDBValidKey | IDBKeyRange;
  direction?: IDBCursorDirection;
  limit?: number;
}

const DEFAULT_DATABASE_NAME = "readmekit-db";
const DEFAULT_DATABASE_VERSION = 1;

const databaseConnections = new Map<
  string,
  Promise<IDBDatabase>
>();

/**
 * Check IndexedDB browser support.
 */
export function isIndexedDBSupported(): boolean {
  return typeof indexedDB !== "undefined";
}

/**
 * Generate a database connection key.
 */
function getDatabaseKey(
  options: IndexedDBOptions = {}
): string {
  return `${options.databaseName ?? DEFAULT_DATABASE_NAME}:${
    options.version ?? DEFAULT_DATABASE_VERSION
  }`;
}

/**
 * Open or create an IndexedDB database.
 */
export function openDatabase(
  options: IndexedDBOptions = {}
): Promise<IDBDatabase> {
  if (!isIndexedDBSupported()) {
    return Promise.reject(
      new Error("IndexedDB is not supported in this browser.")
    );
  }

  const databaseName =
    options.databaseName ?? DEFAULT_DATABASE_NAME;

  const version =
    options.version ?? DEFAULT_DATABASE_VERSION;

  const key = getDatabaseKey(options);

  const existingConnection = databaseConnections.get(key);

  if (existingConnection) {
    return existingConnection;
  }

  const connection = new Promise<IDBDatabase>(
    (resolve, reject) => {
      const request = indexedDB.open(databaseName, version);

      request.onupgradeneeded = () => {
        const database = request.result;

        // Add database schema changes here.
        if (!database.objectStoreNames.contains("assets")) {
          const assetStore = database.createObjectStore(
            "assets",
            { keyPath: "id" }
          );

          assetStore.createIndex("name", "name", {
            unique: false,
          });

          assetStore.createIndex("type", "type", {
            unique: false,
          });

          assetStore.createIndex("createdAt", "createdAt", {
            unique: false,
          });
        }

        if (!database.objectStoreNames.contains("drafts")) {
          const draftStore = database.createObjectStore(
            "drafts",
            { keyPath: "id" }
          );

          draftStore.createIndex("updatedAt", "updatedAt", {
            unique: false,
          });
        }
      };

      request.onsuccess = () => {
        const database = request.result;

        database.onversionchange = () => {
          database.close();
          databaseConnections.delete(key);
        };

        resolve(database);
      };

      request.onerror = () => {
        databaseConnections.delete(key);

        reject(
          request.error ??
            new Error("Unable to open IndexedDB database.")
        );
      };

      request.onblocked = () => {
        databaseConnections.delete(key);

        reject(
          new Error(
            "Database upgrade is blocked by another connection."
          )
        );
      };
    }
  );

  databaseConnections.set(key, connection);

  return connection;
}

/**
 * Create an object store.
 * This function must be called inside a version upgrade.
 */
export function createObjectStore(
  database: IDBDatabase,
  storeName: string,
  options: ObjectStoreOptions = {}
): IDBObjectStore {
  if (database.objectStoreNames.contains(storeName)) {
    throw new Error(
      `Object store "${storeName}" already exists.`
    );
  }

  const store = database.createObjectStore(storeName, {
    keyPath: options.keyPath ?? "id",
    autoIncrement: options.autoIncrement ?? false,
  });

  for (const index of options.indexes ?? []) {
    store.createIndex(index.name, index.keyPath, {
      unique: index.unique ?? false,
      multiEntry: index.multiEntry ?? false,
    });
  }

  return store;
}

/**
 * Execute a transaction safely.
 */
export async function runTransaction<T>(
  storeNames: string | string[],
  mode: IDBTransactionMode,
  callback: (transaction: IDBTransaction) => Promise<T>,
  options: IndexedDBOptions = {}
): Promise<T> {
  const database = await openDatabase(options);

  const transaction = database.transaction(
    storeNames,
    mode
  );

  const completion = new Promise<void>(
    (resolve, reject) => {
      transaction.oncomplete = () => resolve();

      transaction.onerror = () => {
        reject(
          transaction.error ??
            new Error("IndexedDB transaction failed.")
        );
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
            new Error("IndexedDB transaction was aborted.")
        );
      };
    }
  );

  try {
    const result = await callback(transaction);

    await completion;

    return result;
  } catch (error) {
    try {
      transaction.abort();
    } catch {
      // Transaction may already be inactive.
    }

    throw error;
  }
}

/**
 * Add a new record to an object store.
 */
export async function addRecord<T extends IndexedDBRecord>(
  storeName: string,
  record: T,
  options: IndexedDBOptions = {}
): Promise<IDBValidKey> {
  return runTransaction(
    storeName,
    "readwrite",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .add(record);

        request.onsuccess = () => resolve(request.result);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to add record.")
          );
      }),
    options
  );
}

/**
 * Insert or update a record.
 */
export async function putRecord<T extends IndexedDBRecord>(
  storeName: string,
  record: T,
  options: IndexedDBOptions = {}
): Promise<IDBValidKey> {
  return runTransaction(
    storeName,
    "readwrite",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .put(record);

        request.onsuccess = () => resolve(request.result);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to save record.")
          );
      }),
    options
  );
}

/**
 * Retrieve a record by its primary key.
 */
export async function getRecord<T>(
  storeName: string,
  id: IDBValidKey,
  options: IndexedDBOptions = {}
): Promise<T | null> {
  return runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .get(id);

        request.onsuccess = () =>
          resolve((request.result as T | undefined) ?? null);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to retrieve record.")
          );
      }),
    options
  );
}

/**
 * Retrieve all records from an object store.
 */
export async function getAllRecords<T>(
  storeName: string,
  options: IndexedDBOptions = {}
): Promise<T[]> {
  return runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .getAll();

        request.onsuccess = () =>
          resolve(request.result as T[]);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to retrieve records.")
          );
      }),
    options
  );
}

/**
 * Retrieve records using an index or key range.
 */
export async function queryRecords<T>(
  storeName: string,
  queryOptions: QueryOptions = {},
  options: IndexedDBOptions = {}
): Promise<T[]> {
  const {
    indexName,
    query,
    direction = "next",
    limit,
  } = queryOptions;

  return runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      new Promise((resolve, reject) => {
        const store = transaction.objectStore(storeName);

        const source = indexName
          ? store.index(indexName)
          : store;

        const request = source.openCursor(
          query ?? null,
          direction
        );

        const results: T[] = [];

        request.onsuccess = () => {
          const cursor = request.result;

          if (!cursor) {
            resolve(results);
            return;
          }

          results.push(cursor.value as T);

          if (
            limit !== undefined &&
            results.length >= limit
          ) {
            resolve(results);
            return;
          }

          cursor.continue();
        };

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to query records.")
          );
      }),
    options
  );
}

/**
 * Delete a record by its primary key.
 */
export async function deleteRecord(
  storeName: string,
  id: IDBValidKey,
  options: IndexedDBOptions = {}
): Promise<void> {
  return runTransaction(
    storeName,
    "readwrite",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .delete(id);

        request.onsuccess = () => resolve();

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to delete record.")
          );
      }),
    options
  );
}

/**
 * Clear all records from an object store.
 */
export async function clearStore(
  storeName: string,
  options: IndexedDBOptions = {}
): Promise<void> {
  return runTransaction(
    storeName,
    "readwrite",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .clear();

        request.onsuccess = () => resolve();

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to clear object store.")
          );
      }),
    options
  );
}

/**
 * Check whether a record exists.
 */
export async function recordExists(
  storeName: string,
  id: IDBValidKey,
  options: IndexedDBOptions = {}
): Promise<boolean> {
  return runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .getKey(id);

        request.onsuccess = () =>
          resolve(request.result !== undefined);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to check record.")
          );
      }),
    options
  );
}

/**
 * Count records in an object store.
 */
export async function countRecords(
  storeName: string,
  options: IndexedDBOptions = {}
): Promise<number> {
  return runTransaction(
    storeName,
    "readonly",
    (transaction) =>
      new Promise((resolve, reject) => {
        const request = transaction
          .objectStore(storeName)
          .count();

        request.onsuccess = () => resolve(request.result);

        request.onerror = () =>
          reject(
            request.error ??
              new Error("Unable to count records.")
          );
      }),
    options
  );
}

/**
 * Delete an IndexedDB database.
 */
export function deleteDatabase(
  databaseName = DEFAULT_DATABASE_NAME
): Promise<void> {
  if (!isIndexedDBSupported()) {
    return Promise.reject(
      new Error("IndexedDB is not supported in this browser.")
    );
  }

  for (const [key, connection] of databaseConnections) {
    if (key.startsWith(`${databaseName}:`)) {
      void connection.then(
        (database) => database.close(),
        () => undefined
      );

      databaseConnections.delete(key);
    }
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(databaseName);

    request.onsuccess = () => resolve();

    request.onerror = () =>
      reject(
        request.error ??
          new Error("Unable to delete database.")
      );

    request.onblocked = () =>
      reject(
        new Error("Database deletion is blocked.")
      );
  });
}

/**
 * Close an open database connection.
 */
export async function closeDatabase(
  options: IndexedDBOptions = {}
): Promise<void> {
  const key = getDatabaseKey(options);
  const connection = databaseConnections.get(key);

  if (!connection) return;

  databaseConnections.delete(key);

  const database = await connection;
  database.close();
}

const indexedDBStorage = {
  isIndexedDBSupported,
  openDatabase,
  createObjectStore,
  runTransaction,
  addRecord,
  putRecord,
  getRecord,
  getAllRecords,
  queryRecords,
  deleteRecord,
  clearStore,
  recordExists,
  countRecords,
  deleteDatabase,
  closeDatabase,
};

export default indexedDBStorage;