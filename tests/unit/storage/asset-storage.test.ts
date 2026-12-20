
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import "fake-indexeddb/auto";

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

import type {
  StoredAsset,
  AssetType,
} from "@/lib/storage/asset-storage";

const DB_NAME = "asset-storage-test-db";
const STORE_NAME = "test-assets";

const storageOptions = {
  databaseName: DB_NAME,
  storeName: STORE_NAME,
  version: 1,
};

function createBlob(
  content = "Test asset content",
  type = "text/plain"
): Blob {
  return new Blob([content], { type });
}

function createFile(
  name = "README.md",
  content = "# Test README",
  type = "text/markdown"
): File {
  return new File([content], name, { type });
}

async function resetDatabase() {
  await clearAssets(storageOptions);
}

describe("Asset Storage", () => {
  beforeEach(async () => {
    await closeAssetDatabase(storageOptions);
    await resetDatabase();
  });

  afterEach(async () => {
    await clearAssets(storageOptions);
    await closeAssetDatabase(storageOptions);
  });

  describe("saveAsset", () => {
    it("should save a Blob successfully", async () => {
      const blob = createBlob();

      const asset = await saveAsset(
        blob,
        {},
        storageOptions
      );

      expect(asset).toMatchObject({
        name: "untitled-asset",
        type: "file",
        mimeType: "text/plain",
        size: blob.size,
        blob,
      });

      expect(asset.id).toBeTruthy();
      expect(asset.createdAt).toBeTypeOf("number");
      expect(asset.updatedAt).toBe(asset.createdAt);
    });

    it("should save a File using its filename", async () => {
      const file = createFile("project.md");

      const asset = await saveAsset(
        file,
        {},
        storageOptions
      );

      expect(asset.name).toBe("project.md");
    });

    it("should use a custom asset ID", async () => {
      const asset = await saveAsset(
        createBlob(),
        { id: "custom-asset-id" },
        storageOptions
      );

      expect(asset.id).toBe("custom-asset-id");
    });

    it("should use a custom asset name", async () => {
      const asset = await saveAsset(
        createBlob(),
        { name: "custom-name.txt" },
        storageOptions
      );

      expect(asset.name).toBe("custom-name.txt");
    });

    it.each([
      ["image/png", "image"],
      ["image/jpeg", "image"],
      ["application/pdf", "document"],
      [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "document",
      ],
      ["application/msword", "document"],
      ["text/plain", "file"],
      ["application/json", "file"],
      ["", "other"],
    ] as [string, AssetType][])(
      "should detect asset type for MIME type %s",
      async (mimeType, expectedType) => {
        const blob = createBlob("content", mimeType);

        const asset = await saveAsset(
          blob,
          {},
          storageOptions
        );

        expect(asset.type).toBe(expectedType);
      }
    );

    it("should use a custom asset type", async () => {
      const asset = await saveAsset(
        createBlob(),
        { type: "document" },
        storageOptions
      );

      expect(asset.type).toBe("document");
    });

    it("should save custom metadata", async () => {
      const metadata = {
        source: "README editor",
        version: 2,
        tags: ["markdown", "project"],
      };

      const asset = await saveAsset(
        createBlob(),
        { metadata },
        storageOptions
      );

      expect(asset.metadata).toEqual(metadata);
    });

    it("should preserve an empty MIME type as application/octet-stream", async () => {
      const asset = await saveAsset(
        createBlob("content", ""),
        {},
        storageOptions
      );

      expect(asset.mimeType).toBe("application/octet-stream");
    });

    it("should reject a non-Blob value", async () => {
      await expect(
        saveAsset(
          "invalid" as unknown as Blob,
          {},
          storageOptions
        )
      ).rejects.toThrow("A valid Blob or File is required.");
    });

    it("should generate unique IDs for different assets", async () => {
      const first = await saveAsset(
        createBlob("first"),
        {},
        storageOptions
      );

      const second = await saveAsset(
        createBlob("second"),
        {},
        storageOptions
      );

      expect(first.id).not.toBe(second.id);
    });

    it("should update an existing asset with the same ID", async () => {
      await saveAsset(
        createBlob("first"),
        { id: "same-id", name: "first.txt" },
        storageOptions
      );

      const updated = await saveAsset(
        createBlob("second"),
        { id: "same-id", name: "second.txt" },
        storageOptions
      );

      expect(updated.name).toBe("second.txt");

      const stored = await getAsset(
        "same-id",
        storageOptions
      );

      expect(stored?.name).toBe("second.txt");
    });
  });

  describe("getAsset", () => {
    it("should retrieve an existing asset by ID", async () => {
      const saved = await saveAsset(
        createBlob(),
        { id: "asset-1" },
        storageOptions
      );

      const result = await getAsset(
        saved.id,
        storageOptions
      );

      expect(result).not.toBeNull();
      expect(result?.id).toBe(saved.id);
      expect(result?.name).toBe(saved.name);
    });

    it("should return null for a missing asset", async () => {
      const result = await getAsset(
        "missing-id",
        storageOptions
      );

      expect(result).toBeNull();
    });
  });

  describe("getAllAssets", () => {
    it("should return all stored assets", async () => {
      await saveAsset(
        createBlob("first"),
        { id: "asset-1" },
        storageOptions
      );

      await saveAsset(
        createBlob("second"),
        { id: "asset-2" },
        storageOptions
      );

      const assets = await getAllAssets(storageOptions);

      expect(assets).toHaveLength(2);
      expect(assets.map((asset) => asset.id)).toEqual(
        expect.arrayContaining(["asset-1", "asset-2"])
      );
    });

    it("should return an empty array when storage is empty", async () => {
      const assets = await getAllAssets(storageOptions);

      expect(assets).toEqual([]);
    });
  });

  describe("getAssetsByType", () => {
    it("should return only assets matching the requested type", async () => {
      await saveAsset(
        createBlob("image", "image/png"),
        { id: "image-1" },
        storageOptions
      );

      await saveAsset(
        createBlob("document", "application/pdf"),
        { id: "document-1" },
        storageOptions
      );

      await saveAsset(
        createBlob("text", "text/plain"),
        { id: "file-1" },
        storageOptions
      );

      const images = await getAssetsByType(
        "image",
        storageOptions
      );

      expect(images).toHaveLength(1);
      expect(images[0].id).toBe("image-1");
    });

    it("should return an empty array when no assets match", async () => {
      await saveAsset(
        createBlob(),
        { id: "file-1" },
        storageOptions
      );

      const documents = await getAssetsByType(
        "document",
        storageOptions
      );

      expect(documents).toEqual([]);
    });
  });

  describe("deleteAsset", () => {
    it("should delete an existing asset", async () => {
      await saveAsset(
        createBlob(),
        { id: "delete-me" },
        storageOptions
      );

      await deleteAsset("delete-me", storageOptions);

      expect(
        await getAsset("delete-me", storageOptions)
      ).toBeNull();
    });

    it("should not throw when deleting a missing asset", async () => {
      await expect(
        deleteAsset("missing-id", storageOptions)
      ).resolves.toBeUndefined();
    });
  });

  describe("assetExists", () => {
    it("should return true for an existing asset", async () => {
      await saveAsset(
        createBlob(),
        { id: "exists-1" },
        storageOptions
      );

      await expect(
        assetExists("exists-1", storageOptions)
      ).resolves.toBe(true);
    });

    it("should return false for a missing asset", async () => {
      await expect(
        assetExists("missing-id", storageOptions)
      ).resolves.toBe(false);
    });
  });

  describe("clearAssets", () => {
    it("should remove all stored assets", async () => {
      await saveAsset(
        createBlob("first"),
        { id: "asset-1" },
        storageOptions
      );

      await saveAsset(
        createBlob("second"),
        { id: "asset-2" },
        storageOptions
      );

      await clearAssets(storageOptions);

      expect(await getAllAssets(storageOptions)).toEqual([]);
    });
  });

  describe("createAssetURL", () => {
    it("should create an object URL from a Blob", () => {
      const blob = createBlob();

      const createObjectURL = vi
        .spyOn(URL, "createObjectURL")
        .mockReturnValue("blob:test-url");

      const result = createAssetURL(blob);

      expect(result).toBe("blob:test-url");
      expect(createObjectURL).toHaveBeenCalledWith(blob);

      createObjectURL.mockRestore();
    });

    it("should create an object URL from a StoredAsset", () => {
      const blob = createBlob();

      const asset = {
        id: "asset-1",
        name: "test.txt",
        type: "file",
        mimeType: "text/plain",
        size: blob.size,
        blob,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      } satisfies StoredAsset;

      const createObjectURL = vi
        .spyOn(URL, "createObjectURL")
        .mockReturnValue("blob:asset-url");

      expect(createAssetURL(asset)).toBe("blob:asset-url");
      expect(createObjectURL).toHaveBeenCalledWith(blob);

      createObjectURL.mockRestore();
    });
  });

  describe("revokeAssetURL", () => {
    it("should revoke an object URL", () => {
      const revokeObjectURL = vi.spyOn(
        URL,
        "revokeObjectURL"
      ).mockImplementation(() => {});

      revokeAssetURL("blob:test-url");

      expect(revokeObjectURL).toHaveBeenCalledWith(
        "blob:test-url"
      );

      revokeObjectURL.mockRestore();
    });
  });

  describe("getAssetStorageSize", () => {
    it("should calculate total storage size", async () => {
      await saveAsset(
        createBlob("12345"),
        { id: "asset-1" },
        storageOptions
      );

      await saveAsset(
        createBlob("1234567890"),
        { id: "asset-2" },
        storageOptions
      );

      const size = await getAssetStorageSize(
        storageOptions
      );

      expect(size).toBe(15);
    });

    it("should return zero when no assets are stored", async () => {
      const size = await getAssetStorageSize(
        storageOptions
      );

      expect(size).toBe(0);
    });
  });

  describe("closeAssetDatabase", () => {
    it("should close the database connection", async () => {
      await saveAsset(
        createBlob(),
        { id: "asset-1" },
        storageOptions
      );

      await expect(
        closeAssetDatabase(storageOptions)
      ).resolves.toBeUndefined();

      // A subsequent operation should reopen the database.
      const assets = await getAllAssets(storageOptions);

      expect(assets).toHaveLength(1);
    });

    it("should safely return when no database connection exists", async () => {
      await closeAssetDatabase(storageOptions);

      await expect(
        closeAssetDatabase(storageOptions)
      ).resolves.toBeUndefined();
    });
  });
});
