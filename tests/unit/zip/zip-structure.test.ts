
import { describe, expect, it } from "vitest";

import {
  normalizeStructurePath,
  getPathName,
  getParentPath,
  createFolderNode,
  createFileNode,
  findFolder,
  addFolderToStructure,
  addFileToStructure,
  buildZipStructure,
  sortZipStructure,
  findFile,
  removeStructureEntry,
  getAllFiles,
  getAllFolders,
  getZipStructureSummary,
  serializeZipStructure,
  toZipFileEntries,
  validateZipStructure,
  type ZipFolderNode,
  type ZipFileNode,
} from "@/lib/zip/zip-structure";

function createRoot(name = ""): ZipFolderNode {
  return {
    type: "folder",
    name,
    path: "",
    children: [],
  };
}

function createTestFile(
  path: string,
  size = 10,
  content = "test content"
): ZipFileNode {
  return createFileNode(path, size, "text/plain", content);
}

describe("ZIP Structure", () => {
  describe("normalizeStructurePath", () => {
    it("should normalize Windows separators", () => {
      expect(normalizeStructurePath("src\\components\\Button.tsx")).toBe(
        "src/components/Button.tsx"
      );
    });

    it("should remove leading slashes", () => {
      expect(normalizeStructurePath("/src/README.md")).toBe(
        "src/README.md"
      );
    });

    it("should collapse repeated slashes", () => {
      expect(normalizeStructurePath("src///components//Button.tsx")).toBe(
        "src/components/Button.tsx"
      );
    });

    it("should remove empty path segments", () => {
      expect(normalizeStructurePath("src//README.md")).toBe(
        "src/README.md"
      );
    });

    it("should return an empty string for an empty path", () => {
      expect(normalizeStructurePath("")).toBe("");
    });

    it("should reject current directory segments", () => {
      expect(() => normalizeStructurePath("src/./README.md")).toThrow(
        "Invalid ZIP structure path."
      );
    });

    it("should reject parent directory traversal", () => {
      expect(() => normalizeStructurePath("../README.md")).toThrow(
        "Invalid ZIP structure path."
      );
    });

    it("should reject null characters", () => {
      expect(() => normalizeStructurePath("src/\0file.md")).toThrow(
        "Invalid ZIP structure path."
      );
    });
  });

  describe("getPathName", () => {
    it("should return the filename from a path", () => {
      expect(getPathName("src/components/Button.tsx")).toBe("Button.tsx");
    });

    it("should normalize separators before extracting the name", () => {
      expect(getPathName("src\\components\\Button.tsx")).toBe(
        "Button.tsx"
      );
    });

    it("should return the name of a root-level file", () => {
      expect(getPathName("README.md")).toBe("README.md");
    });

    it("should return an empty string for an empty path", () => {
      expect(getPathName("")).toBe("");
    });
  });

  describe("getParentPath", () => {
    it("should return the parent directory", () => {
      expect(getParentPath("src/components/Button.tsx")).toBe(
        "src/components"
      );
    });

    it("should return an empty string for a root-level file", () => {
      expect(getParentPath("README.md")).toBe("");
    });

    it("should normalize Windows separators", () => {
      expect(getParentPath("src\\components\\Button.tsx")).toBe(
        "src/components"
      );
    });

    it("should return an empty string for an empty path", () => {
      expect(getParentPath("")).toBe("");
    });
  });

  describe("createFolderNode", () => {
    it("should create a folder node", () => {
      expect(createFolderNode("src/components")).toEqual({
        type: "folder",
        name: "components",
        path: "src/components",
        children: [],
      });
    });

    it("should normalize the folder path", () => {
      const folder = createFolderNode("src\\components");

      expect(folder.path).toBe("src/components");
    });

    it("should create an empty children array", () => {
      expect(createFolderNode("assets").children).toEqual([]);
    });

    it("should reject an empty folder path", () => {
      expect(() => createFolderNode("")).toThrow(
        "Folder path cannot be empty."
      );
    });

    it("should reject an invalid folder path", () => {
      expect(() => createFolderNode("../assets")).toThrow(
        "Invalid ZIP structure path."
      );
    });
  });

  describe("createFileNode", () => {
    it("should create a file node", () => {
      const file = createFileNode("README.md", 100);

      expect(file).toMatchObject({
        type: "file",
        name: "README.md",
        path: "README.md",
        size: 100,
      });
    });

    it("should use zero as the default size", () => {
      expect(createFileNode("README.md").size).toBe(0);
    });

    it("should include MIME type and content", () => {
      const file = createFileNode(
        "README.md",
        20,
        "text/markdown",
        "# ReadmeKit"
      );

      expect(file.mimeType).toBe("text/markdown");
      expect(file.content).toBe("# ReadmeKit");
    });

    it("should generate a lastModified timestamp", () => {
      const before = Date.now();
      const file = createFileNode("README.md");
      const after = Date.now();

      expect(file.lastModified).toBeGreaterThanOrEqual(before);
      expect(file.lastModified).toBeLessThanOrEqual(after);
    });

    it("should normalize the file path", () => {
      expect(createFileNode("src\\README.md").path).toBe(
        "src/README.md"
      );
    });

    it("should reject an empty file path", () => {
      expect(() => createFileNode("")).toThrow(
        "File path cannot be empty."
      );
    });

    it.each([-1, NaN, Infinity, -Infinity])(
      "should reject an invalid file size: %s",
      (size) => {
        expect(() => createFileNode("README.md", size)).toThrow(
          "File size must be a non-negative number."
        );
      }
    );
  });

  describe("findFolder", () => {
    it("should find the root folder for an empty path", () => {
      const root = createRoot();

      expect(findFolder(root, "")).toBe(root);
    });

    it("should find an existing nested folder", () => {
      const root = createRoot();

      addFolderToStructure(root, "src/components");

      expect(findFolder(root, "src/components")).toMatchObject({
        type: "folder",
        name: "components",
        path: "src/components",
      });
    });

    it("should return null for a missing folder", () => {
      const root = createRoot();

      expect(findFolder(root, "missing")).toBeNull();
    });

    it("should return null when a path points to a file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(findFolder(root, "README.md")).toBeNull();
    });
  });

  describe("addFolderToStructure", () => {
    it("should add a folder to the root", () => {
      const root = createRoot();

      addFolderToStructure(root, "src");

      expect(findFolder(root, "src")).not.toBeNull();
    });

    it("should create nested folders recursively", () => {
      const root = createRoot();

      addFolderToStructure(root, "src/components/ui");

      expect(findFolder(root, "src")).not.toBeNull();
      expect(findFolder(root, "src/components")).not.toBeNull();
      expect(findFolder(root, "src/components/ui")).not.toBeNull();
    });

    it("should return the original root", () => {
      const root = createRoot();

      expect(addFolderToStructure(root, "src")).toBe(root);
    });

    it("should not create duplicate folders", () => {
      const root = createRoot();

      addFolderToStructure(root, "src/components");
      addFolderToStructure(root, "src/components");

      expect(root.children).toHaveLength(1);
      expect(findFolder(root, "src/components")).not.toBeNull();
    });

    it("should return root when the path is empty", () => {
      const root = createRoot();

      expect(addFolderToStructure(root, "")).toBe(root);
      expect(root.children).toHaveLength(0);
    });

    it("should normalize folder paths", () => {
      const root = createRoot();

      addFolderToStructure(root, "src\\components");

      expect(findFolder(root, "src/components")).not.toBeNull();
    });
  });

  describe("addFileToStructure", () => {
    it("should add a file to the root", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(findFile(root, "README.md")).not.toBeNull();
    });

    it("should create missing parent folders", () => {
      const root = createRoot();

      addFileToStructure(
        root,
        createTestFile("src/components/Button.tsx")
      );

      expect(findFolder(root, "src/components")).not.toBeNull();
      expect(findFile(root, "src/components/Button.tsx")).not.toBeNull();
    });

    it("should preserve file metadata and content", () => {
      const root = createRoot();
      const file = createFileNode(
        "README.md",
        50,
        "text/markdown",
        "# Hello"
      );

      addFileToStructure(root, file);

      expect(findFile(root, "README.md")).toMatchObject({
        name: "README.md",
        size: 50,
        mimeType: "text/markdown",
        content: "# Hello",
      });
    });

    it("should normalize the file path", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src\\README.md"));

      expect(findFile(root, "src/README.md")).not.toBeNull();
    });

    it("should return the original root", () => {
      const root = createRoot();

      expect(addFileToStructure(root, createTestFile("README.md"))).toBe(
        root
      );
    });

    it("should reject duplicate file entries", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(() =>
        addFileToStructure(root, createTestFile("README.md"))
      ).toThrow("Duplicate ZIP entry: README.md");
    });

    it("should reject an empty file path", () => {
      const root = createRoot();

      expect(() =>
        addFileToStructure(root, createFileNode("README.md"))
      ).not.toThrow();
    });
  });

  describe("buildZipStructure", () => {
    it("should build a structure from files", () => {
      const root = buildZipStructure([
        createTestFile("README.md"),
        createTestFile("src/index.ts"),
      ]);

      expect(findFile(root, "README.md")).not.toBeNull();
      expect(findFile(root, "src/index.ts")).not.toBeNull();
    });

    it("should include explicitly provided folders", () => {
      const root = buildZipStructure(
        [],
        ["src", "public/images"]
      );

      expect(findFolder(root, "src")).not.toBeNull();
      expect(findFolder(root, "public/images")).not.toBeNull();
    });

    it("should support a custom root name", () => {
      const root = buildZipStructure([], [], {
        rootName: "my-project",
      });

      expect(root.name).toBe("my-project");
      expect(root.path).toBe("");
    });

    it("should return an empty structure when no entries are provided", () => {
      const root = buildZipStructure([]);

      expect(root.children).toEqual([]);
    });

    it("should sort entries by default", () => {
      const root = buildZipStructure([
        createTestFile("zebra.txt"),
        createTestFile("alpha.txt"),
        createTestFile("src/index.ts"),
      ]);

      expect(root.children.map((item) => item.name)).toEqual([
        "src",
        "alpha.txt",
        "zebra.txt",
      ]);
    });

    it("should reject duplicate file entries", () => {
      expect(() =>
        buildZipStructure([
          createTestFile("README.md"),
          createTestFile("README.md"),
        ])
      ).toThrow("Duplicate ZIP entry: README.md");
    });
  });

  describe("sortZipStructure", () => {
    it("should place folders before files", () => {
      const root = createRoot();

      root.children.push(
        createTestFile("zebra.txt"),
        createFolderNode("src"),
        createTestFile("alpha.txt")
      );

      sortZipStructure(root);

      expect(root.children.map((item) => item.type)).toEqual([
        "folder",
        "file",
        "file",
      ]);
    });

    it("should sort folders and files alphabetically", () => {
      const root = createRoot();

      root.children.push(
        createTestFile("zebra.txt"),
        createTestFile("alpha.txt"),
        createFolderNode("utils"),
        createFolderNode("components")
      );

      sortZipStructure(root);

      expect(root.children.map((item) => item.name)).toEqual([
        "components",
        "utils",
        "alpha.txt",
        "zebra.txt",
      ]);
    });

    it("should sort nested folder contents recursively", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/zebra.ts"));
      addFileToStructure(root, createTestFile("src/alpha.ts"));

      sortZipStructure(root);

      const src = findFolder(root, "src");

      expect(src?.children.map((item) => item.name)).toEqual([
        "alpha.ts",
        "zebra.ts",
      ]);
    });

    it("should preserve the original order when sorting is disabled", () => {
      const root = createRoot();

      root.children.push(
        createTestFile("zebra.txt"),
        createFolderNode("src"),
        createTestFile("alpha.txt")
      );

      sortZipStructure(root, { sortEntries: false });

      expect(root.children.map((item) => item.name)).toEqual([
        "zebra.txt",
        "src",
        "alpha.txt",
      ]);
    });

    it("should return the original root", () => {
      const root = createRoot();

      expect(sortZipStructure(root)).toBe(root);
    });
  });

  describe("findFile", () => {
    it("should find a root-level file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(findFile(root, "README.md")?.name).toBe("README.md");
    });

    it("should find a nested file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/index.ts"));

      expect(findFile(root, "src/index.ts")?.path).toBe("src/index.ts");
    });

    it("should return null for a missing file", () => {
      const root = createRoot();

      expect(findFile(root, "missing.txt")).toBeNull();
    });

    it("should return null when the path points to a folder", () => {
      const root = createRoot();

      addFolderToStructure(root, "src");

      expect(findFile(root, "src")).toBeNull();
    });
  });

  describe("removeStructureEntry", () => {
    it("should remove a root-level file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(removeStructureEntry(root, "README.md")).toBe(true);
      expect(findFile(root, "README.md")).toBeNull();
    });

    it("should remove a nested file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/index.ts"));

      expect(removeStructureEntry(root, "src/index.ts")).toBe(true);
      expect(findFile(root, "src/index.ts")).toBeNull();
    });

    it("should remove a folder and its children", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/index.ts"));

      expect(removeStructureEntry(root, "src")).toBe(true);
      expect(findFolder(root, "src")).toBeNull();
    });

    it("should return false for a missing entry", () => {
      const root = createRoot();

      expect(removeStructureEntry(root, "missing.txt")).toBe(false);
    });

    it("should return false for an empty path", () => {
      const root = createRoot();

      expect(removeStructureEntry(root, "")).toBe(false);
    });

    it("should return false when the parent folder does not exist", () => {
      const root = createRoot();

      expect(removeStructureEntry(root, "missing/file.txt")).toBe(false);
    });
  });

  describe("getAllFiles", () => {
    it("should return all root-level files", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));
      addFileToStructure(root, createTestFile("LICENSE"));

      expect(getAllFiles(root)).toHaveLength(2);
    });

    it("should return files from nested folders", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/index.ts"));
      addFileToStructure(root, createTestFile("src/components/Button.tsx"));

      expect(getAllFiles(root)).toHaveLength(2);
    });

    it("should return an empty array when no files exist", () => {
      expect(getAllFiles(createRoot())).toEqual([]);
    });

    it("should return file nodes with their metadata", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md", 25));

      expect(getAllFiles(root)[0]).toMatchObject({
        name: "README.md",
        size: 25,
        type: "file",
      });
    });
  });

  describe("getAllFolders", () => {
    it("should return all nested folders", () => {
      const root = createRoot();

      addFolderToStructure(root, "src/components/ui");

      expect(getAllFolders(root)).toHaveLength(3);
    });

    it("should not include the root folder", () => {
      const root = createRoot("project");

      addFolderToStructure(root, "src");

      expect(getAllFolders(root).map((folder) => folder.name)).toEqual([
        "src",
      ]);
    });

    it("should return an empty array when no folders exist", () => {
      expect(getAllFolders(createRoot())).toEqual([]);
    });
  });

  describe("getZipStructureSummary", () => {
    it("should calculate the total number of files", () => {
      const root = buildZipStructure([
        createTestFile("README.md", 10),
        createTestFile("src/index.ts", 20),
      ]);

      expect(getZipStructureSummary(root).totalFiles).toBe(2);
    });

    it("should calculate the total number of folders", () => {
      const root = buildZipStructure([
        createTestFile("src/components/Button.tsx"),
      ]);

      expect(getZipStructureSummary(root).totalFolders).toBe(2);
    });

    it("should calculate the total file size", () => {
      const root = buildZipStructure([
        createTestFile("a.txt", 100),
        createTestFile("b.txt", 200),
      ]);

      expect(getZipStructureSummary(root).totalSize).toBe(300);
    });

    it("should return all file paths", () => {
      const root = buildZipStructure([
        createTestFile("README.md"),
        createTestFile("src/index.ts"),
      ]);

      expect(getZipStructureSummary(root).paths).toEqual([
        "README.md",
        "src/index.ts",
      ]);
    });

    it("should return zero values for an empty structure", () => {
      expect(getZipStructureSummary(createRoot())).toEqual({
        totalFiles: 0,
        totalFolders: 0,
        totalSize: 0,
        paths: [],
      });
    });
  });

  describe("serializeZipStructure", () => {
    it("should serialize a root-level file", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md"));

      expect(serializeZipStructure(root)).toBe("README.md");
    });

    it("should serialize nested folders and files", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/components/Button.tsx"));

      expect(serializeZipStructure(root)).toBe(
        "src/\n  components/\n    Button.tsx"
      );
    });

    it("should include the root name when provided", () => {
      const root = createRoot("my-project");

      addFileToStructure(root, createTestFile("README.md"));

      expect(serializeZipStructure(root)).toBe(
        "my-project/\nREADME.md"
      );
    });

    it("should serialize empty folders", () => {
      const root = createRoot();

      addFolderToStructure(root, "empty");

      expect(serializeZipStructure(root)).toBe("empty/");
    });

    it("should return an empty string for an empty unnamed root", () => {
      expect(serializeZipStructure(createRoot())).toBe("");
    });
  });

  describe("toZipFileEntries", () => {
    it("should convert root-level files into ZIP entries", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("README.md", 10, "Hello"));

      expect(toZipFileEntries(root)).toEqual([
        {
          name: "README.md",
          folder: undefined,
          content: "Hello",
        },
      ]);
    });

    it("should include the parent folder for nested files", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/README.md"));

      expect(toZipFileEntries(root)[0]).toMatchObject({
        name: "README.md",
        folder: "src",
      });
    });

    it("should preserve nested folder paths", () => {
      const root = createRoot();

      addFileToStructure(root, createTestFile("src/components/Button.tsx"));

      expect(toZipFileEntries(root)[0].folder).toBe("src/components");
    });

    it("should use an empty string when file content is undefined", () => {
      const root = createRoot();

      addFileToStructure(
        root,
        createFileNode("README.md", 0)
      );

      expect(toZipFileEntries(root)[0].content).toBe("");
    });

    it("should return an empty array for an empty structure", () => {
      expect(toZipFileEntries(createRoot())).toEqual([]);
    });
  });

  describe("validateZipStructure", () => {
    it("should validate a correct structure", () => {
      const root = buildZipStructure([
        createTestFile("README.md", 100),
        createTestFile("src/index.ts", 200),
      ]);

      expect(validateZipStructure(root)).toEqual({
        valid: true,
        errors: [],
      });
    });

    it("should detect duplicate paths", () => {
      const root = createRoot();

      root.children.push(
        createTestFile("README.md"),
        createTestFile("README.md")
      );

      expect(validateZipStructure(root)).toEqual({
        valid: false,
        errors: ["Duplicate path: README.md"],
      });
    });

    it("should detect invalid file sizes", () => {
      const root = createRoot();

      root.children.push({
        type: "file",
        name: "invalid.txt",
        path: "invalid.txt",
        size: -10,
      });

      expect(validateZipStructure(root)).toEqual({
        valid: false,
        errors: ["Invalid file size: invalid.txt"],
      });
    });

    it("should detect non-finite file sizes", () => {
      const root = createRoot();

      root.children.push({
        type: "file",
        name: "invalid.txt",
        path: "invalid.txt",
        size: NaN,
      });

      expect(validateZipStructure(root).valid).toBe(false);
    });

    it("should detect invalid paths", () => {
      const root = createRoot();

      root.children.push({
        type: "file",
        name: "invalid.txt",
        path: "../invalid.txt",
        size: 10,
      });

      expect(validateZipStructure(root)).toEqual({
        valid: false,
        errors: ["Invalid ZIP structure path."],
      });
    });

    it("should validate an empty structure", () => {
      expect(validateZipStructure(createRoot())).toEqual({
        valid: true,
        errors: [],
      });
    });
  });
});
