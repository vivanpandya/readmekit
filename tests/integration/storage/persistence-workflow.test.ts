
/**
 * Storage Persistence Integration Tests
 *
 * Covers:
 * - Asset Storage (IndexedDB)
 * - Local Storage utilities
 * - IndexedDB utilities
 */

// @vitest-environment jsdom

import "fake-indexeddb/auto";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

// Asset Storage
import {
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
} from "@/lib/storage/asset-storage";

// Local Storage
import {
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
} from "@/lib/storage/local-storage";

// IndexedDB
import {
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
} from "@/lib/storage/indexed-db";

const ASSET_TEST_PREFIX = "readmekit-storage-test";
const INDEXED_DB_TEST_NAME = "readmekit-indexed-db-test";

const indexedDBOptions = {
  databaseName: INDEXED_DB_TEST_NAME,
  version: 1,
};

const localStorageOptions = {
  prefix: ASSET_TEST_PREFIX,
};

const createBlob = (
  content = "Hello ReadmeKit",
  type = "text/plain"
) => new Blob([content], { type });

const createAsset = async (
  name = "test.txt",
  type = "text/plain"
) => {
  return saveAsset(
    new File(["Test content"], name, { type })
  );
};

// ======================================================
// ASSET STORAGE
// ======================================================

describe("Asset Storage Persistence Workflow", () => {
  beforeEach(async () => {
    await clearAssets();
  });

  afterEach(async () => {
    await clearAssets();
    await closeAssetDatabase();
  });

  describe("saveAsset()", () => {
    it("should save a Blob as an asset", async () => {
      const blob = createBlob();

      const asset = await saveAsset(blob);

      expect(asset.id).toBeTruthy();
      expect(asset.blob).toBe(blob);
      expect(asset.size).toBe(blob.size);
      expect(asset.mimeType).toBe("text/plain");
      expect(asset.name).toBe("untitled-asset");
      expect(asset.type).toBe("file");
    });

    it("should save a File with its original filename", async () => {
      const file = new File(
        ["README content"],
        "README.md",
        { type: "text/markdown" }
      );

      const asset = await saveAsset(file);

      expect(asset.name).toBe("README.md");
      expect(asset.size).toBe(file.size);
      expect(asset.mimeType).toBe("text/markdown");
    });

    it("should detect image assets", async () => {
      const file = new File(
        ["image data"],
        "photo.png",
        { type: "image/png" }
      );

      const asset = await saveAsset(file);

      expect(asset.type).toBe("image");
    });

    it("should detect PDF documents", async () => {
      const file = new File(
        ["pdf data"],
        "document.pdf",
        { type: "application/pdf" }
      );

      const asset = await saveAsset(file);

      expect(asset.type).toBe("document");
    });

    it("should detect Word documents", async () => {
      const file = new File(
        ["document data"],
        "document.docx",
        {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }
      );

      const asset = await saveAsset(file);

      expect(asset.type).toBe("document");
    });

    it("should support custom asset options", async () => {
      const asset = await saveAsset(
        createBlob(),
        {
          id: "custom-asset-id",
          name: "custom.md",
          type: "document",
          metadata: {
            source: "upload",
            category: "readme",
          },
        }
      );

      expect(asset.id).toBe("custom-asset-id");
      expect(asset.name).toBe("custom.md");
      expect(asset.type).toBe("document");
      expect(asset.metadata).toEqual({
        source: "upload",
        category: "readme",
      });
    });

    it("should generate unique IDs for different assets", async () => {
      const first = await saveAsset(createBlob());
      const second = await saveAsset(createBlob());

      expect(first.id).not.toBe(second.id);
    });

    it("should set creation and update timestamps", async () => {
      const asset = await saveAsset(createBlob());

      expect(asset.createdAt).toBeGreaterThan(0);
      expect(asset.updatedAt).toBe(asset.createdAt);
    });

    it("should reject invalid input", async () => {
      await expect(
        saveAsset("invalid" as unknown as Blob)
      ).rejects.toThrow(
        "A valid Blob or File is required."
      );
    });

    it("should use put semantics for an existing ID", async () => {
      await saveAsset(createBlob("First"), {
        id: "replace-me",
      });

      const updated = await saveAsset(
        createBlob("Second"),
        { id: "replace-me" }
      );

      expect(updated.id).toBe("replace-me");

      const stored = await getAsset("replace-me");

      expect(await stored?.blob.text()).toBe("Second");
      expect(await getAllAssets()).toHaveLength(1);
    });
  });

  describe("getAsset()", () => {
    it("should retrieve an asset by ID", async () => {
      const saved = await createAsset();

      const result = await getAsset(saved.id);

      expect(result).not.toBeNull();
      expect(result?.id).toBe(saved.id);
      expect(result?.name).toBe("test.txt");
    });

    it("should return null for a missing asset", async () => {
      const result = await getAsset("missing-asset");

      expect(result).toBeNull();
    });
  });

  describe("getAllAssets()", () => {
    it("should retrieve all stored assets", async () => {
      await createAsset("one.txt");
      await createAsset("two.txt");
      await createAsset("three.txt");

      const assets = await getAllAssets();

      expect(assets).toHaveLength(3);
    });

    it("should return an empty array when no assets exist", async () => {
      const assets = await getAllAssets();

      expect(assets).toEqual([]);
    });
  });

  describe("getAssetsByType()", () => {
    it("should filter assets by type", async () => {
      await saveAsset(
        new File(["image"], "photo.png", {
          type: "image/png",
        })
      );

      await saveAsset(
        new File(["document"], "document.pdf", {
          type: "application/pdf",
        })
      );

      await createAsset("notes.txt");

      const images = await getAssetsByType("image");
      const documents = await getAssetsByType("document");
      const files = await getAssetsByType("file");

      expect(images).toHaveLength(1);
      expect(documents).toHaveLength(1);
      expect(files).toHaveLength(1);
    });

    it("should return an empty array for a type without matches", async () => {
      await createAsset();

      const result = await getAssetsByType("other");

      expect(result).toEqual([]);
    });
  });

  describe("deleteAsset()", () => {
    it("should delete an existing asset", async () => {
      const asset = await createAsset();

      await deleteAsset(asset.id);

      expect(await getAsset(asset.id)).toBeNull();
    });

    it("should not affect other assets", async () => {
      const first = await createAsset("first.txt");
      const second = await createAsset("second.txt");

      await deleteAsset(first.id);

      expect(await getAsset(first.id)).toBeNull();
      expect(await getAsset(second.id)).not.toBeNull();
    });
  });

  describe("assetExists()", () => {
    it("should return true for an existing asset", async () => {
      const asset = await createAsset();

      expect(await assetExists(asset.id)).toBe(true);
    });

    it("should return false for a missing asset", async () => {
      expect(await assetExists("missing")).toBe(false);
    });
  });

  describe("clearAssets()", () => {
    it("should remove all stored assets", async () => {
      await createAsset("one.txt");
      await createAsset("two.txt");

      await clearAssets();

      expect(await getAllAssets()).toEqual([]);
    });
  });

  describe("Asset URL utilities", () => {
    it("should create an object URL from a Blob", () => {
      const createURL = vi.fn(() => "blob:test-url");

      vi.stubGlobal("URL", {
        ...URL,
        createObjectURL: createURL,
        revokeObjectURL: vi.fn(),
      });

      const blob = createBlob();
      const url = createAssetURL(blob);

      expect(url).toBe("blob:test-url");
      expect(createURL).toHaveBeenCalledWith(blob);
    });

    it("should create an object URL from a StoredAsset", async () => {
      const createURL = vi.fn(() => "blob:asset-url");

      vi.stubGlobal("URL", {
        ...URL,
        createObjectURL: createURL,
        revokeObjectURL: vi.fn(),
      });

      const asset = await createAsset();

      const url = createAssetURL(asset);

      expect(url).toBe("blob:asset-url");
      expect(createURL).toHaveBeenCalledWith(asset.blob);
    });

    it("should revoke an object URL", () => {
      const revokeURL = vi.fn();

      vi.stubGlobal("URL", {
        ...URL,
        createObjectURL: vi.fn(),
        revokeObjectURL: revokeURL,
      });

      revokeAssetURL("blob:test-url");

      expect(revokeURL).toHaveBeenCalledWith(
        "blob:test-url"
      );
    });
  });

  describe("getAssetStorageSize()", () => {
    it("should calculate total asset size", async () => {
      await saveAsset(createBlob("Hello"));
      await saveAsset(createBlob("World!"));

      const expectedSize =
        "Hello".length + "World!".length;

      expect(await getAssetStorageSize()).toBe(
        expectedSize
      );
    });

    it("should return zero when no assets exist", async () => {
      expect(await getAssetStorageSize()).toBe(0);
    });
  });
});

// ======================================================
// LOCAL STORAGE
// ======================================================

describe("Local Storage Persistence Workflow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("isLocalStorageSupported()", () => {
    it("should detect localStorage support", () => {
      expect(isLocalStorageSupported()).toBe(true);
    });
  });

  describe("setStorageItem() and getStorageItem()", () => {
    it("should save and retrieve a string", () => {
      expect(
        setStorageItem(
          "username",
          "Vivan",
          localStorageOptions
        )
      ).toBe(true);

      expect(
        getStorageItem(
          "username",
          "",
          localStorageOptions
        )
      ).toBe("Vivan");
    });

    it("should serialize objects", () => {
      const value = {
        name: "Vivan",
        role: "Developer",
        active: true,
      };

      setStorageItem(
        "profile",
        value,
        localStorageOptions
      );

      expect(
        getStorageItem(
          "profile",
          null,
          localStorageOptions
        )
      ).toEqual(value);
    });

    it("should serialize arrays", () => {
      const value = ["React", "Next.js", "TypeScript"];

      setStorageItem(
        "skills",
        value,
        localStorageOptions
      );

      expect(
        getStorageItem(
          "skills",
          [],
          localStorageOptions
        )
      ).toEqual(value);
    });

    it("should return fallback for a missing key", () => {
      expect(
        getStorageItem(
          "missing",
          "fallback",
          localStorageOptions
        )
      ).toBe("fallback");
    });

    it("should support non-serialized values", () => {
      setStorageItem(
        "plain",
        "plain text",
        {
          ...localStorageOptions,
          serialize: false,
        }
      );

      expect(
        getStorageItem(
          "plain",
          "",
          {
            ...localStorageOptions,
            serialize: false,
          }
        )
      ).toBe("plain text");
    });

    it("should isolate values by prefix", () => {
      setStorageItem("key", "first", {
        prefix: "first-app",
      });

      setStorageItem("key", "second", {
        prefix: "second-app",
      });

      expect(
        getStorageItem("key", "", {
          prefix: "first-app",
        })
      ).toBe("first");

      expect(
        getStorageItem("key", "", {
          prefix: "second-app",
        })
      ).toBe("second");
    });

    it("should reject an empty storage key", () => {
      expect(() =>
        setStorageItem(
          "   ",
          "value",
          localStorageOptions
        )
      ).toThrow("Storage key cannot be empty.");
    });
  });

  describe("removeStorageItem() and hasStorageItem()", () => {
    it("should remove a stored item", () => {
      setStorageItem(
        "remove-me",
        "value",
        localStorageOptions
      );

      expect(
        removeStorageItem(
          "remove-me",
          localStorageOptions
        )
      ).toBe(true);

      expect(
        hasStorageItem(
          "remove-me",
          localStorageOptions
        )
      ).toBe(false);
    });

    it("should detect existing items", () => {
      setStorageItem(
        "exists",
        "value",
        localStorageOptions
      );

      expect(
        hasStorageItem(
          "exists",
          localStorageOptions
        )
      ).toBe(true);
    });

    it("should return false for missing items", () => {
      expect(
        hasStorageItem(
          "missing",
          localStorageOptions
        )
      ).toBe(false);
    });
  });

  describe("getStorageKeys()", () => {
    it("should return only keys belonging to the prefix", () => {
      setStorageItem(
        "first",
        1,
        localStorageOptions
      );

      setStorageItem(
        "second",
        2,
        localStorageOptions
      );

      setStorageItem(
        "external",
        3,
        { prefix: "another-app" }
      );

      expect(
        getStorageKeys(localStorageOptions).sort()
      ).toEqual(["first", "second"]);
    });

    it("should return an empty array when no matching keys exist", () => {
      expect(
        getStorageKeys(localStorageOptions)
      ).toEqual([]);
    });
  });

  describe("clearStorage()", () => {
    it("should clear only application-specific keys", () => {
      setStorageItem(
        "first",
        "one",
        localStorageOptions
      );

      setStorageItem(
        "second",
        "two",
        localStorageOptions
      );

      setStorageItem(
        "external",
        "keep",
        { prefix: "external-app" }
      );

      expect(
        clearStorage(localStorageOptions)
      ).toBe(true);

      expect(
        getStorageKeys(localStorageOptions)
      ).toEqual([]);

      expect(
        getStorageItem(
          "external",
          "",
          { prefix: "external-app" }
        )
      ).toBe("keep");
    });
  });

  describe("updateStorageItem()", () => {
    it("should update an existing object", () => {
      setStorageItem(
        "profile",
        {
          name: "Vivan",
          role: "Student",
        },
        localStorageOptions
      );

      const updated = updateStorageItem(
        "profile",
        { role: "Developer" },
        localStorageOptions
      );

      expect(updated).toEqual({
        name: "Vivan",
        role: "Developer",
      });
    });

    it("should return null for a missing key", () => {
      expect(
        updateStorageItem(
          "missing",
          { name: "Vivan" },
          localStorageOptions
        )
      ).toBeNull();
    });

    it("should return null for an array value", () => {
      setStorageItem(
        "array",
        ["one", "two"],
        localStorageOptions
      );

      expect(
        updateStorageItem(
          "array",
          { extra: true },
          localStorageOptions
        )
      ).toBeNull();
    });
  });

  describe("getStorageSize()", () => {
    it("should calculate approximate storage size", () => {
      setStorageItem(
        "name",
        "Vivan",
        localStorageOptions
      );

      const size = getStorageSize(localStorageOptions);

      expect(size).toBeGreaterThan(0);
    });

    it("should return zero when no matching values exist", () => {
      expect(
        getStorageSize(localStorageOptions)
      ).toBe(0);
    });
  });

  describe("Storage entries", () => {
    it("should save a timestamped storage entry", () => {
      const before = Date.now();

      setStorageEntry(
        "draft",
        { content: "# Hello" },
        localStorageOptions
      );

      const entry = getStorageEntry(
        "draft",
        localStorageOptions
      );

      expect(entry).toEqual({
        key: "draft",
        value: { content: "# Hello" },
        updatedAt: expect.any(Number),
      });

      expect(entry!.updatedAt).toBeGreaterThanOrEqual(
        before
      );
    });

    it("should return null for a missing entry", () => {
      expect(
        getStorageEntry(
          "missing",
          localStorageOptions
        )
      ).toBeNull();
    });
  });

  describe("subscribeToStorage()", () => {
    it("should subscribe to matching storage events", () => {
      const callback = vi.fn();

      const unsubscribe = subscribeToStorage(
        callback,
        "draft",
        localStorageOptions
      );

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: `${ASSET_TEST_PREFIX}:draft`,
          storageArea: localStorage,
          newValue: "updated",
        })
      );

      expect(callback).toHaveBeenCalledTimes(1);

      unsubscribe();
    });

    it("should ignore events for unrelated keys", () => {
      const callback = vi.fn();

      const unsubscribe = subscribeToStorage(
        callback,
        "draft",
        localStorageOptions
      );

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: `${ASSET_TEST_PREFIX}:another-key`,
          storageArea: localStorage,
        })
      );

      expect(callback).not.toHaveBeenCalled();

      unsubscribe();
    });

    it("should stop receiving events after unsubscribe", () => {
      const callback = vi.fn();

      const unsubscribe = subscribeToStorage(
        callback,
        "draft",
        localStorageOptions
      );

      unsubscribe();

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: `${ASSET_TEST_PREFIX}:draft`,
          storageArea: localStorage,
        })
      );

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe("getStorageEstimate()", () => {
    it("should return storage usage information when supported", async () => {
      vi.stubGlobal("navigator", {
        ...navigator,
        storage: {
          estimate: vi.fn().mockResolvedValue({
            usage: 500,
            quota: 1000,
          }),
        },
      });

      const estimate = await getStorageEstimate();

      expect(estimate).toEqual({
        usage: 500,
        quota: 1000,
        usagePercentage: 50,
      });
    });

    it("should return null when estimation is unavailable", async () => {
      vi.stubGlobal("navigator", {
        ...navigator,
        storage: undefined,
      });

      expect(await getStorageEstimate()).toBeNull();
    });
  });
});

// ======================================================
// INDEXEDDB
// ======================================================

describe("IndexedDB Persistence Workflow", () => {
  beforeEach(async () => {
    await deleteDatabase(INDEXED_DB_TEST_NAME);
  });

  afterEach(async () => {
    await closeDatabase(indexedDBOptions);
    await deleteDatabase(INDEXED_DB_TEST_NAME);
  });

  describe("Database support and initialization", () => {
    it("should detect IndexedDB support", () => {
      expect(isIndexedDBSupported()).toBe(true);
    });

    it("should open and create the database", async () => {
      const database = await openDatabase(indexedDBOptions);

      expect(database.name).toBe(INDEXED_DB_TEST_NAME);
      expect(database.objectStoreNames.contains("assets")).toBe(true);
      expect(database.objectStoreNames.contains("drafts")).toBe(true);
    });

    it("should reuse an existing database connection", async () => {
      const first = await openDatabase(indexedDBOptions);
      const second = await openDatabase(indexedDBOptions);

      expect(first).toBe(second);
    });

    it("should create the expected indexes", async () => {
      const database = await openDatabase(indexedDBOptions);

      const transaction = database.transaction(
        "assets",
        "readonly"
      );

      const store = transaction.objectStore("assets");

      expect(store.indexNames.contains("name")).toBe(true);
      expect(store.indexNames.contains("type")).toBe(true);
      expect(store.indexNames.contains("createdAt")).toBe(true);
    });
  });

  describe("createObjectStore()", () => {
    it("should reject creating an existing object store", async () => {
      const database = await openDatabase(indexedDBOptions);

      expect(() =>
        createObjectStore(database, "assets")
      ).toThrow('Object store "assets" already exists.');
    });
  });

  describe("addRecord()", () => {
    it("should add a new record", async () => {
      const record = {
        id: "asset-1",
        name: "README.md",
        type: "document",
      };

      const key = await addRecord(
        "assets",
        record,
        indexedDBOptions
      );

      expect(key).toBe("asset-1");
    });

    it("should reject duplicate primary keys", async () => {
      const record = {
        id: "duplicate",
        name: "first.txt",
      };

      await addRecord(
        "assets",
        record,
        indexedDBOptions
      );

      await expect(
        addRecord(
          "assets",
          record,
          indexedDBOptions
        )
      ).rejects.toBeDefined();
    });
  });

  describe("putRecord()", () => {
    it("should insert a new record", async () => {
      const key = await putRecord(
        "assets",
        {
          id: "put-1",
          name: "README.md",
        },
        indexedDBOptions
      );

      expect(key).toBe("put-1");
    });

    it("should update an existing record", async () => {
      await putRecord(
        "assets",
        {
          id: "put-2",
          name: "old.md",
        },
        indexedDBOptions
      );

      await putRecord(
        "assets",
        {
          id: "put-2",
          name: "updated.md",
        },
        indexedDBOptions
      );

      const result = await getRecord(
        "assets",
        "put-2",
        indexedDBOptions
      );

      expect(result).toEqual({
        id: "put-2",
        name: "updated.md",
      });
    });
  });

  describe("getRecord() and getAllRecords()", () => {
    it("should retrieve a record by its primary key", async () => {
      await addRecord(
        "assets",
        {
          id: "get-1",
          name: "test.md",
        },
        indexedDBOptions
      );

      const result = await getRecord(
        "assets",
        "get-1",
        indexedDBOptions
      );

      expect(result).toEqual({
        id: "get-1",
        name: "test.md",
      });
    });

    it("should return null for a missing record", async () => {
      const result = await getRecord(
        "assets",
        "missing",
        indexedDBOptions
      );

      expect(result).toBeNull();
    });

    it("should retrieve all records", async () => {
      await addRecord(
        "assets",
        { id: "one", name: "one.md" },
        indexedDBOptions
      );

      await addRecord(
        "assets",
        { id: "two", name: "two.md" },
        indexedDBOptions
      );

      const results = await getAllRecords(
        "assets",
        indexedDBOptions
      );

      expect(results).toHaveLength(2);
    });
  });

  describe("queryRecords()", () => {
    beforeEach(async () => {
      await addRecord(
        "assets",
        {
          id: "query-1",
          name: "first.md",
          type: "document",
        },
        indexedDBOptions
      );

      await addRecord(
        "assets",
        {
          id: "query-2",
          name: "second.md",
          type: "document",
        },
        indexedDBOptions
      );

      await addRecord(
        "assets",
        {
          id: "query-3",
          name: "image.png",
          type: "image",
        },
        indexedDBOptions
      );
    });

    it("should query records by index", async () => {
        const results = await queryRecords<{
        id: string;
        name: string;
        type: string;
        }>(
        "assets",
        {
            indexName: "type",
            query: "document",
        },
        indexedDBOptions
        );

        expect(results).toHaveLength(2);

        expect(
        results.every(
            (record) => record.type === "document"
        )
        ).toBe(true);
    });

    it("should query records without an index", async () => {
      const results = await queryRecords(
        "assets",
        {},
        indexedDBOptions
      );

      expect(results).toHaveLength(3);
    });

    it("should respect the query limit", async () => {
      const results = await queryRecords(
        "assets",
        { limit: 2 },
        indexedDBOptions
      );

      expect(results).toHaveLength(2);
    });

    it("should return an empty array when no records match", async () => {
      const results = await queryRecords(
        "assets",
        {
          indexName: "type",
          query: "missing",
        },
        indexedDBOptions
      );

      expect(results).toEqual([]);
    });
  });

  describe("deleteRecord()", () => {
    it("should delete a record", async () => {
      await addRecord(
        "assets",
        {
          id: "delete-1",
          name: "delete.md",
        },
        indexedDBOptions
      );

      await deleteRecord(
        "assets",
        "delete-1",
        indexedDBOptions
      );

      expect(
        await getRecord(
          "assets",
          "delete-1",
          indexedDBOptions
        )
      ).toBeNull();
    });
  });

  describe("recordExists()", () => {
    it("should return true for an existing record", async () => {
      await addRecord(
        "assets",
        {
          id: "exists-1",
          name: "exists.md",
        },
        indexedDBOptions
      );

      expect(
        await recordExists(
          "assets",
          "exists-1",
          indexedDBOptions
        )
      ).toBe(true);
    });

    it("should return false for a missing record", async () => {
      expect(
        await recordExists(
          "assets",
          "missing",
          indexedDBOptions
        )
      ).toBe(false);
    });
  });

  describe("countRecords()", () => {
    it("should return the total record count", async () => {
      await addRecord(
        "assets",
        { id: "count-1" },
        indexedDBOptions
      );

      await addRecord(
        "assets",
        { id: "count-2" },
        indexedDBOptions
      );

      expect(
        await countRecords("assets", indexedDBOptions)
      ).toBe(2);
    });

    it("should return zero for an empty store", async () => {
      expect(
        await countRecords("assets", indexedDBOptions)
      ).toBe(0);
    });
  });

  describe("clearStore()", () => {
    it("should clear all records from an object store", async () => {
      await addRecord(
        "assets",
        { id: "clear-1" },
        indexedDBOptions
      );

      await addRecord(
        "assets",
        { id: "clear-2" },
        indexedDBOptions
      );

      await clearStore("assets", indexedDBOptions);

      expect(
        await getAllRecords("assets", indexedDBOptions)
      ).toEqual([]);
    });
  });

  describe("runTransaction()", () => {
    it("should execute a transaction callback", async () => {
      const result = await runTransaction(
        "assets",
        "readonly",
        async (transaction) => {
          return new Promise<number>((resolve, reject) => {
            const request = transaction
              .objectStore("assets")
              .count();

            request.onsuccess = () =>
              resolve(request.result);

            request.onerror = () =>
              reject(request.error);
          });
        },
        indexedDBOptions
      );

      expect(result).toBe(0);
    });

    it("should propagate callback errors", async () => {
      await expect(
        runTransaction(
          "assets",
          "readonly",
          async () => {
            throw new Error("Transaction callback failed");
          },
          indexedDBOptions
        )
      ).rejects.toThrow(
        "Transaction callback failed"
      );
    });
  });

  describe("closeDatabase() and deleteDatabase()", () => {
    it("should close an open database connection", async () => {
      const database = await openDatabase(indexedDBOptions);

      await closeDatabase(indexedDBOptions);

      expect(() =>
        database.transaction("assets", "readonly")
      ).toThrow();
    });

    it("should delete the database", async () => {
      await openDatabase(indexedDBOptions);

      await closeDatabase(indexedDBOptions);

      await deleteDatabase(INDEXED_DB_TEST_NAME);

        const databaseInfos = await indexedDB.databases();

        const databaseNames = databaseInfos.map(
        (database) => database.name ?? ""
        );

        expect(databaseNames).not.toContain(
        INDEXED_DB_TEST_NAME
        );

      expect(databaseNames).not.toContain(
        INDEXED_DB_TEST_NAME
      );
    });
  });
});
