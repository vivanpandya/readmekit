
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";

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

const PREFIX = "test-readmekit";

const options = {
  prefix: PREFIX,
};

describe("Local Storage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // --------------------------------------------------
  // isLocalStorageSupported
  // --------------------------------------------------

  describe("isLocalStorageSupported", () => {
    it("should return true when localStorage is available", () => {
      expect(isLocalStorageSupported()).toBe(true);
    });

    it("should return false when localStorage throws an error", () => {
      const spy = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw new Error("Storage unavailable");
        });

      expect(isLocalStorageSupported()).toBe(false);

      spy.mockRestore();
    });
  });

  // --------------------------------------------------
  // setStorageItem
  // --------------------------------------------------

  describe("setStorageItem", () => {
    it("should save a string value", () => {
      const result = setStorageItem(
        "username",
        "Vivan",
        options
      );

      expect(result).toBe(true);
      expect(
        localStorage.getItem(`${PREFIX}:username`)
      ).toBe('"Vivan"');
    });

    it("should serialize objects as JSON", () => {
      const user = {
        name: "Vivan",
        age: 21,
      };

      expect(
        setStorageItem("user", user, options)
      ).toBe(true);

      expect(
        JSON.parse(
          localStorage.getItem(`${PREFIX}:user`)!
        )
      ).toEqual(user);
    });

    it("should serialize arrays", () => {
      const result = setStorageItem(
        "items",
        [1, 2, 3],
        options
      );

      expect(result).toBe(true);

      expect(
        JSON.parse(
          localStorage.getItem(`${PREFIX}:items`)!
        )
      ).toEqual([1, 2, 3]);
    });

    it("should support custom prefixes", () => {
      setStorageItem("name", "Vivan", {
        prefix: "custom",
      });

      expect(
        localStorage.getItem("custom:name")
      ).toBe('"Vivan"');
    });

    it("should save values without serialization", () => {
      const result = setStorageItem(
        "raw",
        "hello",
        {
          ...options,
          serialize: false,
        }
      );

      expect(result).toBe(true);
      expect(
        localStorage.getItem(`${PREFIX}:raw`)
      ).toBe("hello");
    });

    it("should return false when storage saving fails", () => {
      vi.spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw new Error("Quota exceeded");
        });

      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(
        setStorageItem("key", "value", options)
      ).toBe(false);

      expect(consoleSpy).toHaveBeenCalled();
    });

    it("should throw when the storage key is empty", () => {
      expect(() =>
        setStorageItem("", "value", options)
      ).toThrow("Storage key cannot be empty.");
    });

    it("should throw when the storage key contains only whitespace", () => {
      expect(() =>
        setStorageItem("   ", "value", options)
      ).toThrow("Storage key cannot be empty.");
    });
  });

  // --------------------------------------------------
  // getStorageItem
  // --------------------------------------------------

  describe("getStorageItem", () => {
    it("should retrieve a stored value", () => {
      setStorageItem("name", "Vivan", options);

      expect(
        getStorageItem("name", "", options)
      ).toBe("Vivan");
    });

    it("should retrieve a stored object", () => {
      const user = {
        name: "Vivan",
        age: 21,
      };

      setStorageItem("user", user, options);

      expect(
        getStorageItem("user", null, options)
      ).toEqual(user);
    });

    it("should return fallback when key does not exist", () => {
      expect(
        getStorageItem("missing", "default", options)
      ).toBe("default");
    });

    it("should return fallback when stored JSON is invalid", () => {
      localStorage.setItem(
        `${PREFIX}:invalid`,
        "{invalid json"
      );

      expect(
        getStorageItem("invalid", "fallback", options)
      ).toBe("fallback");
    });

    it("should return raw values when serialization is disabled", () => {
      localStorage.setItem(
        `${PREFIX}:raw`,
        "plain text"
      );

      expect(
        getStorageItem("raw", "", {
          ...options,
          serialize: false,
        })
      ).toBe("plain text");
    });

    it("should throw when the storage key is empty", () => {
      expect(() =>
        getStorageItem("", null, options)
      ).toThrow("Storage key cannot be empty.");
    });
  });

  // --------------------------------------------------
  // removeStorageItem
  // --------------------------------------------------

  describe("removeStorageItem", () => {
    it("should remove an existing item", () => {
      setStorageItem("name", "Vivan", options);

      expect(
        removeStorageItem("name", options)
      ).toBe(true);

      expect(
        localStorage.getItem(`${PREFIX}:name`)
      ).toBeNull();
    });

    it("should return true when removing a missing item", () => {
      expect(
        removeStorageItem("missing", options)
      ).toBe(true);
    });

    it("should throw when the storage key is empty", () => {
      expect(() =>
        removeStorageItem("", options)
      ).toThrow("Storage key cannot be empty.");
    });
  });

  // --------------------------------------------------
  // hasStorageItem
  // --------------------------------------------------

  describe("hasStorageItem", () => {
    it("should return true when an item exists", () => {
      setStorageItem("name", "Vivan", options);

      expect(
        hasStorageItem("name", options)
      ).toBe(true);
    });

    it("should return false when an item does not exist", () => {
      expect(
        hasStorageItem("missing", options)
      ).toBe(false);
    });

    it("should throw when the storage key is empty", () => {
      expect(() =>
        hasStorageItem("", options)
      ).toThrow("Storage key cannot be empty.");
    });
  });

  // --------------------------------------------------
  // getStorageKeys
  // --------------------------------------------------

  describe("getStorageKeys", () => {
    it("should return keys belonging to the application prefix", () => {
      setStorageItem("username", "Vivan", options);
      setStorageItem("theme", "dark", options);

      localStorage.setItem("other:setting", "value");

      expect(getStorageKeys(options)).toEqual([
        "username",
        "theme",
      ]);
    });

    it("should return an empty array when no matching keys exist", () => {
      localStorage.setItem("other:key", "value");

      expect(getStorageKeys(options)).toEqual([]);
    });

    it("should return keys without their prefix", () => {
      setStorageItem("project", "ReadmeKit", options);

      expect(getStorageKeys(options)).toContain("project");
    });
  });

  // --------------------------------------------------
  // clearStorage
  // --------------------------------------------------

  describe("clearStorage", () => {
    it("should clear application-specific storage items", () => {
      setStorageItem("username", "Vivan", options);
      setStorageItem("theme", "dark", options);

      expect(clearStorage(options)).toBe(true);

      expect(
        localStorage.getItem(`${PREFIX}:username`)
      ).toBeNull();

      expect(
        localStorage.getItem(`${PREFIX}:theme`)
      ).toBeNull();
    });

    it("should preserve items belonging to other prefixes", () => {
      setStorageItem("username", "Vivan", options);

      localStorage.setItem("other:setting", "value");

      clearStorage(options);

      expect(
        localStorage.getItem("other:setting")
      ).toBe("value");
    });

    it("should return true when there are no application items", () => {
      expect(clearStorage(options)).toBe(true);
    });
  });

  // --------------------------------------------------
  // updateStorageItem
  // --------------------------------------------------

  describe("updateStorageItem", () => {
    it("should update an existing object", () => {
      setStorageItem(
        "user",
        {
          name: "Vivan",
          age: 21,
        },
        options
      );

      const result = updateStorageItem<{
        name: string;
        age: number;
      }>(
        "user",
        {
          age: 22,
        },
        options
      );

      expect(result).toEqual({
        name: "Vivan",
        age: 22,
      });
    });

    it("should preserve existing properties", () => {
      setStorageItem(
        "user",
        {
          name: "Vivan",
          age: 21,
          city: "Banswara",
        },
        options
      );

      const result = updateStorageItem(
        "user",
        {
          age: 22,
        },
        options
      );

      expect(result).toEqual({
        name: "Vivan",
        age: 22,
        city: "Banswara",
      });
    });

    it("should return null when the key does not exist", () => {
      expect(
        updateStorageItem(
          "missing",
          { name: "Vivan" },
          options
        )
      ).toBeNull();
    });

    it("should return null when the stored value is an array", () => {
      setStorageItem("items", [1, 2, 3], options);

      expect(
        updateStorageItem(
          "items",
          { value: 4 },
          options
        )
      ).toBeNull();
    });

    it("should return null when the stored value is a primitive", () => {
      setStorageItem("count", 10, options);

      expect(
        updateStorageItem(
          "count",
          { value: 20 },
          options
        )
      ).toBeNull();
    });
  });

  // --------------------------------------------------
  // getStorageSize
  // --------------------------------------------------

  describe("getStorageSize", () => {
    it("should calculate approximate storage size", () => {
      setStorageItem("name", "Vivan", options);

      const key = `${PREFIX}:name`;
      const value = JSON.stringify("Vivan");

      const expectedSize = (key.length + value.length) * 2;

      expect(getStorageSize(options)).toBe(expectedSize);
    });

    it("should return zero when no application items exist", () => {
      expect(getStorageSize(options)).toBe(0);
    });

    it("should ignore items belonging to other prefixes", () => {
      localStorage.setItem("other:name", "Vivan");

      expect(getStorageSize(options)).toBe(0);
    });
  });

  // --------------------------------------------------
  // subscribeToStorage
  // --------------------------------------------------

  describe("subscribeToStorage", () => {
    it("should register a storage event listener", () => {
      const callback = vi.fn();

      const addSpy = vi.spyOn(window, "addEventListener");

      subscribeToStorage(callback);

      expect(addSpy).toHaveBeenCalledWith(
        "storage",
        expect.any(Function)
      );
    });

    it("should invoke callback for matching prefixed storage events", () => {
      const callback = vi.fn();

      subscribeToStorage(callback, undefined, options);

      const event = new StorageEvent("storage", {
        key: `${PREFIX}:username`,
        newValue: "Vivan",
        storageArea: localStorage,
      });

      window.dispatchEvent(event);

      expect(callback).toHaveBeenCalledWith(event);
    });

    it("should ignore events belonging to another prefix", () => {
      const callback = vi.fn();

      subscribeToStorage(callback, undefined, options);

      const event = new StorageEvent("storage", {
        key: "other:username",
        newValue: "Vivan",
        storageArea: localStorage,
      });

      window.dispatchEvent(event);

      expect(callback).not.toHaveBeenCalled();
    });

    it("should filter events by a specific key", () => {
      const callback = vi.fn();

      subscribeToStorage(callback, "username", options);

      const event = new StorageEvent("storage", {
        key: `${PREFIX}:theme`,
        newValue: "dark",
        storageArea: localStorage,
      });

      window.dispatchEvent(event);

      expect(callback).not.toHaveBeenCalled();
    });

    it("should invoke callback for a matching specific key", () => {
      const callback = vi.fn();

      subscribeToStorage(callback, "username", options);

      const event = new StorageEvent("storage", {
        key: `${PREFIX}:username`,
        newValue: "Vivan",
        storageArea: localStorage,
      });

      window.dispatchEvent(event);

      expect(callback).toHaveBeenCalledWith(event);
    });

    it("should ignore events from a different storage area", () => {
      const callback = vi.fn();

      subscribeToStorage(callback, undefined, options);

      const event = new StorageEvent("storage", {
        key: `${PREFIX}:username`,
        storageArea: null,
      });

      window.dispatchEvent(event);

      expect(callback).not.toHaveBeenCalled();
    });

    it("should unsubscribe from storage events", () => {
      const callback = vi.fn();

      const unsubscribe = subscribeToStorage(
        callback,
        undefined,
        options
      );

      unsubscribe();

      const event = new StorageEvent("storage", {
        key: `${PREFIX}:username`,
        storageArea: localStorage,
      });

      window.dispatchEvent(event);

      expect(callback).not.toHaveBeenCalled();
    });
  });

  // --------------------------------------------------
  // setStorageEntry
  // --------------------------------------------------

  describe("setStorageEntry", () => {
    it("should save a timestamped storage entry", () => {
      const before = Date.now();

      const result = setStorageEntry(
        "user",
        {
          name: "Vivan",
        },
        options
      );

      const after = Date.now();

      expect(result).toBe(true);

      const entry = getStorageEntry<{ name: string }>(
        "user",
        options
      );

      expect(entry).not.toBeNull();
      expect(entry?.key).toBe("user");
      expect(entry?.value).toEqual({
        name: "Vivan",
      });
      expect(entry?.updatedAt).toBeGreaterThanOrEqual(before);
      expect(entry?.updatedAt).toBeLessThanOrEqual(after);
    });
  });

  // --------------------------------------------------
  // getStorageEntry
  // --------------------------------------------------

  describe("getStorageEntry", () => {
    it("should retrieve a timestamped storage entry", () => {
      setStorageEntry("project", "ReadmeKit", options);

      const entry = getStorageEntry<string>(
        "project",
        options
      );

      expect(entry).toMatchObject({
        key: "project",
        value: "ReadmeKit",
      });

      expect(typeof entry?.updatedAt).toBe("number");
    });

    it("should return null when the entry does not exist", () => {
      expect(
        getStorageEntry("missing", options)
      ).toBeNull();
    });
  });

  // --------------------------------------------------
  // getStorageEstimate
  // --------------------------------------------------

  describe("getStorageEstimate", () => {
    it("should return storage usage information", async () => {
      Object.defineProperty(navigator, "storage", {
        configurable: true,
        value: {
          estimate: vi.fn().mockResolvedValue({
            usage: 500,
            quota: 1000,
          }),
        },
      });

      await expect(getStorageEstimate()).resolves.toEqual({
        usage: 500,
        quota: 1000,
        usagePercentage: 50,
      });
    });

    it("should return zero percentage when quota is zero", async () => {
      Object.defineProperty(navigator, "storage", {
        configurable: true,
        value: {
          estimate: vi.fn().mockResolvedValue({
            usage: 100,
            quota: 0,
          }),
        },
      });

      await expect(getStorageEstimate()).resolves.toEqual({
        usage: 100,
        quota: 0,
        usagePercentage: 0,
      });
    });

    it("should return null when storage estimation fails", async () => {
      Object.defineProperty(navigator, "storage", {
        configurable: true,
        value: {
          estimate: vi.fn().mockRejectedValue(
            new Error("Storage estimate failed")
          ),
        },
      });

      await expect(getStorageEstimate()).resolves.toBeNull();
    });

    it("should use zero for missing usage and quota values", async () => {
      Object.defineProperty(navigator, "storage", {
        configurable: true,
        value: {
          estimate: vi.fn().mockResolvedValue({}),
        },
      });

      await expect(getStorageEstimate()).resolves.toEqual({
        usage: 0,
        quota: 0,
        usagePercentage: 0,
      });
    });
  });
});
