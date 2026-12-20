
import "fake-indexeddb/auto";

import { beforeEach, afterEach, describe, expect, it } from "vitest";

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

const DB_NAME = "readmekit-test-db";

interface TestRecord {
  [key: string]: unknown;
  id: string;
  name: string;
  type: string;
  updatedAt: number;
  value: number;
}

const createRecord = (
  id: string,
  name: string,
  type: TestRecord["type"] = "document",
  updatedAt = Date.now(),
  value: number = 0
): TestRecord => ({
  id,
  name,
  type,
  updatedAt,
  value,
});

describe("IndexedDB Storage", () => {
  beforeEach(async () => {
    await deleteDatabase(DB_NAME);
  });

  afterEach(async () => {
    await closeDatabase({ databaseName: DB_NAME });
    await deleteDatabase(DB_NAME);
  });

  describe("isIndexedDBSupported", () => {
    it("should return true when IndexedDB is available", () => {
      expect(isIndexedDBSupported()).toBe(true);
    });
  });

  describe("openDatabase", () => {
    it("should open a database successfully", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      expect(database).toBeDefined();
      expect(database.name).toBe(DB_NAME);
      expect(database.version).toBe(1);
    });

    it("should return the same connection for repeated calls", async () => {
      const first = openDatabase({
        databaseName: DB_NAME,
      });

      const second = openDatabase({
        databaseName: DB_NAME,
      });

      expect(await first).toBe(await second);
    });

    it("should create the default assets object store", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      expect(database.objectStoreNames.contains("assets")).toBe(true);
    });

    it("should create the default drafts object store", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      expect(database.objectStoreNames.contains("drafts")).toBe(true);
    });

    it("should create indexes for the assets store", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      const transaction = database.transaction("assets", "readonly");
      const store = transaction.objectStore("assets");

      expect(store.indexNames.contains("name")).toBe(true);
      expect(store.indexNames.contains("type")).toBe(true);
      expect(store.indexNames.contains("createdAt")).toBe(true);
    });

    it("should create the updatedAt index for drafts", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      const transaction = database.transaction("drafts", "readonly");
      const store = transaction.objectStore("drafts");

      expect(store.indexNames.contains("updatedAt")).toBe(true);
    });

    it("should support a custom database version", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
        version: 2,
      });

      expect(database.version).toBe(2);
    });
  });

  describe("createObjectStore", () => {
    it("should create an object store with default options", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      const store = createObjectStore(database, "custom");

      expect(store.name).toBe("custom");
      expect(store.keyPath).toBe("id");
      expect(store.autoIncrement).toBe(false);
    });

    it("should create an object store with custom options", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      const store = createObjectStore(database, "custom", {
        keyPath: "key",
        autoIncrement: true,
      });

      expect(store.keyPath).toBe("key");
      expect(store.autoIncrement).toBe(true);
    });

    it("should create configured indexes", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      const store = createObjectStore(database, "custom", {
        indexes: [
          { name: "name", keyPath: "name" },
          { name: "email", keyPath: "email", unique: true },
          { name: "tags", keyPath: "tags", multiEntry: true },
        ],
      });

      expect(store.indexNames.contains("name")).toBe(true);
      expect(store.indexNames.contains("email")).toBe(true);
      expect(store.indexNames.contains("tags")).toBe(true);
      expect(store.index("email").unique).toBe(true);
      expect(store.index("tags").multiEntry).toBe(true);
    });

    it("should throw when the object store already exists", async () => {
      const database = await openDatabase({
        databaseName: DB_NAME,
      });

      expect(() =>
        createObjectStore(database, "assets")
      ).toThrow('Object store "assets" already exists.');
    });
  });

  describe("runTransaction", () => {
    it("should execute a transaction successfully", async () => {
      const result = await runTransaction(
        "assets",
        "readonly",
        async (transaction) => {
          return transaction.objectStore("assets").name;
        },
        { databaseName: DB_NAME }
      );

      expect(result).toBe("assets");
    });

    it("should reject when the callback throws", async () => {
      await expect(
        runTransaction(
          "assets",
          "readonly",
          async () => {
            throw new Error("Callback failed");
          },
          { databaseName: DB_NAME }
        )
      ).rejects.toThrow("Callback failed");
    });
  });

  describe("addRecord", () => {
    it("should add a record and return its key", async () => {
      const record = createRecord("1", "README.md");

      const key = await addRecord("assets", record, {
        databaseName: DB_NAME,
      });

      expect(key).toBe("1");
    });

    it("should reject when adding a duplicate primary key", async () => {
      const record = createRecord("1", "README.md");

      await addRecord("assets", record, {
        databaseName: DB_NAME,
      });

      await expect(
        addRecord("assets", record, {
          databaseName: DB_NAME,
        })
      ).rejects.toBeDefined();
    });
  });

  describe("putRecord", () => {
    it("should insert a new record", async () => {
      const record = createRecord("1", "README.md");

      const key = await putRecord("assets", record, {
        databaseName: DB_NAME,
      });

      expect(key).toBe("1");
    });

    it("should update an existing record", async () => {
      await putRecord(
        "assets",
        createRecord("1", "Old README"),
        { databaseName: DB_NAME }
      );

      await putRecord(
        "assets",
        createRecord("1", "Updated README"),
        { databaseName: DB_NAME }
      );

      const result = await getRecord<TestRecord>(
        "assets",
        "1",
        { databaseName: DB_NAME }
      );

      expect(result?.name).toBe("Updated README");
    });
  });

  describe("getRecord", () => {
    it("should retrieve a record by ID", async () => {
      const record = createRecord("1", "README.md");

      await addRecord("assets", record, {
        databaseName: DB_NAME,
      });

      const result = await getRecord<TestRecord>(
        "assets",
        "1",
        { databaseName: DB_NAME }
      );

      expect(result).toEqual(record);
    });

    it("should return null for a missing record", async () => {
      const result = await getRecord<TestRecord>(
        "assets",
        "missing",
        { databaseName: DB_NAME }
      );

      expect(result).toBeNull();
    });
  });

  describe("getAllRecords", () => {
    it("should retrieve all records", async () => {
      const records = [
        createRecord("1", "README.md"),
        createRecord("2", "LICENSE.md"),
        createRecord("3", "CONTRIBUTING.md"),
      ];

      for (const record of records) {
        await addRecord("assets", record, {
          databaseName: DB_NAME,
        });
      }

      const result = await getAllRecords<TestRecord>(
        "assets",
        { databaseName: DB_NAME }
      );

      expect(result).toHaveLength(3);
      expect(result).toEqual(
        expect.arrayContaining(records)
      );
    });

    it("should return an empty array when the store is empty", async () => {
      const result = await getAllRecords<TestRecord>(
        "assets",
        { databaseName: DB_NAME }
      );

      expect(result).toEqual([]);
    });
  });

  describe("queryRecords", () => {
    beforeEach(async () => {
      const records = [
        createRecord("1", "README.md", "document", 100),
        createRecord("2", "LICENSE.md", "document", 200),
        createRecord("3", "logo.png", "image", 300),
      ];

      for (const record of records) {
        await addRecord("assets", record, {
          databaseName: DB_NAME,
        });
      }
    });

    it("should query records using an index", async () => {
      const result = await queryRecords<TestRecord>(
        "assets",
        {
          indexName: "type",
          query: "document",
        },
        { databaseName: DB_NAME }
      );

      expect(result).toHaveLength(2);
      expect(result.every((item) => item.type === "document")).toBe(true);
    });

    it("should query records without an index", async () => {
      const result = await queryRecords<TestRecord>(
        "assets",
        {},
        { databaseName: DB_NAME }
      );

      expect(result).toHaveLength(3);
    });

    it("should respect the query limit", async () => {
      const result = await queryRecords<TestRecord>(
        "assets",
        { limit: 2 },
        { databaseName: DB_NAME }
      );

      expect(result).toHaveLength(2);
    });

    it("should support reverse cursor direction", async () => {
      const result = await queryRecords<TestRecord>(
        "assets",
        { direction: "prev" },
        { databaseName: DB_NAME }
      );

      expect(result[0].id).toBe("3");
    });

    it("should return an empty array when no records match", async () => {
      const result = await queryRecords<TestRecord>(
        "assets",
        {
          indexName: "type",
          query: "unknown",
        },
        { databaseName: DB_NAME }
      );

      expect(result).toEqual([]);
    });
  });

  describe("deleteRecord", () => {
    it("should delete a record by ID", async () => {
      await addRecord(
        "assets",
        createRecord("1", "README.md"),
        { databaseName: DB_NAME }
      );

      await deleteRecord("assets", "1", {
        databaseName: DB_NAME,
      });

      const result = await getRecord(
        "assets",
        "1",
        { databaseName: DB_NAME }
      );

      expect(result).toBeNull();
    });
  });

  describe("clearStore", () => {
    it("should clear all records from a store", async () => {
      await addRecord(
        "assets",
        createRecord("1", "README.md"),
        { databaseName: DB_NAME }
      );

      await addRecord(
        "assets",
        createRecord("2", "LICENSE.md"),
        { databaseName: DB_NAME }
      );

      await clearStore("assets", {
        databaseName: DB_NAME,
      });

      const result = await getAllRecords(
        "assets",
        { databaseName: DB_NAME }
      );

      expect(result).toEqual([]);
    });
  });

  describe("recordExists", () => {
    it("should return true when a record exists", async () => {
      await addRecord(
        "assets",
        createRecord("1", "README.md"),
        { databaseName: DB_NAME }
      );

      const result = await recordExists(
        "assets",
        "1",
        { databaseName: DB_NAME }
      );

      expect(result).toBe(true);
    });

    it("should return false when a record does not exist", async () => {
      const result = await recordExists(
        "assets",
        "missing",
        { databaseName: DB_NAME }
      );

      expect(result).toBe(false);
    });
  });

  describe("countRecords", () => {
    it("should return the total number of records", async () => {
      await addRecord(
        "assets",
        createRecord("1", "README.md"),
        { databaseName: DB_NAME }
      );

      await addRecord(
        "assets",
        createRecord("2", "LICENSE.md"),
        { databaseName: DB_NAME }
      );

      const result = await countRecords("assets", {
        databaseName: DB_NAME,
      });

      expect(result).toBe(2);
    });

    it("should return zero for an empty store", async () => {
      const result = await countRecords("assets", {
        databaseName: DB_NAME,
      });

      expect(result).toBe(0);
    });
  });

  describe("deleteDatabase", () => {
    it("should delete the specified database", async () => {
      await openDatabase({
        databaseName: DB_NAME,
      });

      await closeDatabase({
        databaseName: DB_NAME,
      });

      await expect(deleteDatabase(DB_NAME)).resolves.toBeUndefined();
    });
  });

  describe("closeDatabase", () => {
    it("should close an open database connection", async () => {
      await openDatabase({
        databaseName: DB_NAME,
      });

      await expect(
        closeDatabase({ databaseName: DB_NAME })
      ).resolves.toBeUndefined();
    });

    it("should safely do nothing when no connection exists", async () => {
      await expect(
        closeDatabase({ databaseName: "nonexistent-db" })
      ).resolves.toBeUndefined();
    });
  });
});
