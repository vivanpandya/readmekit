export type ZipNodeType = "file" | "folder";

export interface ZipFileNode {
  type: "file";
  name: string;
  path: string;
  size: number;
  mimeType?: string;
  content?: Blob | string | ArrayBuffer | Uint8Array;
  lastModified?: number;
}

export interface ZipFolderNode {
  type: "folder";
  name: string;
  path: string;
  children: ZipStructureNode[];
}

export type ZipStructureNode = ZipFileNode | ZipFolderNode;

export interface ZipStructureOptions {
  rootName?: string;
  includeEmptyFolders?: boolean;
  sortEntries?: boolean;
  caseSensitive?: boolean;
}

export interface ZipStructureSummary {
  totalFiles: number;
  totalFolders: number;
  totalSize: number;
  paths: string[];
}

const DEFAULT_STRUCTURE_OPTIONS: Required<ZipStructureOptions> = {
  rootName: "",
  includeEmptyFolders: true,
  sortEntries: true,
  caseSensitive: false,
};

/**
 * Normalize a path into safe ZIP path segments.
 */
export function normalizeStructurePath(path: string): string {
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+/g, "/");

  const segments = normalized.split("/");

  if (
    segments.some(
      (segment) => segment === "." || segment === ".." || /[<>:"|?*\x00-\x1F]/.test(segment)
    )
  ) {
    throw new Error("Invalid ZIP structure path.");
  }

  return segments.filter(Boolean).join("/");
}

/**
 * Get the name of a file or folder from its path.
 */
export function getPathName(path: string): string {
  const normalized = normalizeStructurePath(path);

  const segments = normalized.split("/");

  return segments[segments.length - 1] ?? "";
}

/**
 * Get the parent directory of a path.
 */
export function getParentPath(path: string): string {
  const normalized = normalizeStructurePath(path);

  const segments = normalized.split("/");

  segments.pop();

  return segments.join("/");
}

/**
 * Create a folder node.
 */
export function createFolderNode(path: string): ZipFolderNode {
  const normalized = normalizeStructurePath(path);

  if (!normalized) {
    throw new Error("Folder path cannot be empty.");
  }

  return {
    type: "folder",
    name: getPathName(normalized),
    path: normalized,
    children: [],
  };
}

/**
 * Create a file node.
 */
export function createFileNode(
  path: string,
  size = 0,
  mimeType?: string,
  content?: ZipFileNode["content"]
): ZipFileNode {
  const normalized = normalizeStructurePath(path);

  if (!normalized) {
    throw new Error("File path cannot be empty.");
  }

  if (!Number.isFinite(size) || size < 0) {
    throw new Error("File size must be a non-negative number.");
  }

  return {
    type: "file",
    name: getPathName(normalized),
    path: normalized,
    size,
    mimeType,
    content,
    lastModified: Date.now(),
  };
}

/**
 * Find a folder node by its path.
 */
export function findFolder(root: ZipFolderNode, path: string): ZipFolderNode | null {
  const normalized = normalizeStructurePath(path);

  if (!normalized) return root;

  const segments = normalized.split("/");

  let current: ZipFolderNode = root;

  for (const segment of segments) {
    const child = current.children.find(
      (node): node is ZipFolderNode => node.type === "folder" && node.name === segment
    );

    if (!child) return null;

    current = child;
  }

  return current;
}

/**
 * Add a folder recursively to a ZIP structure.
 */
export function addFolderToStructure(root: ZipFolderNode, folderPath: string): ZipFolderNode {
  const normalized = normalizeStructurePath(folderPath);

  if (!normalized) return root;

  const segments = normalized.split("/");

  let current = root;
  let currentPath = "";

  for (const segment of segments) {
    currentPath = currentPath ? `${currentPath}/${segment}` : segment;

    let folder = current.children.find(
      (node): node is ZipFolderNode => node.type === "folder" && node.name === segment
    );

    if (!folder) {
      folder = {
        type: "folder",
        name: segment,
        path: currentPath,
        children: [],
      };

      current.children.push(folder);
    }

    current = folder;
  }

  return root;
}

/**
 * Add a file to the appropriate folder.
 */
export function addFileToStructure(root: ZipFolderNode, file: ZipFileNode): ZipFolderNode {
  const normalized = normalizeStructurePath(file.path);

  if (!normalized) {
    throw new Error("File path cannot be empty.");
  }

  const parentPath = getParentPath(normalized);

  if (parentPath) {
    addFolderToStructure(root, parentPath);
  }

  const parent = parentPath ? findFolder(root, parentPath) : root;

  if (!parent) {
    throw new Error("Unable to find parent folder.");
  }

  const existing = parent.children.find((node) => node.name === file.name);

  if (existing) {
    throw new Error(`Duplicate ZIP entry: ${file.path}`);
  }

  parent.children.push({
    ...file,
    path: normalized,
  });

  return root;
}

/**
 * Build a ZIP folder hierarchy from file paths.
 */
export function buildZipStructure(
  files: ZipFileNode[],
  folders: string[] = [],
  options: ZipStructureOptions = {}
): ZipFolderNode {
  const settings = {
    ...DEFAULT_STRUCTURE_OPTIONS,
    ...options,
  };

  const root: ZipFolderNode = {
    type: "folder",
    name: settings.rootName,
    path: "",
    children: [],
  };

  for (const folder of folders) {
    addFolderToStructure(root, folder);
  }

  for (const file of files) {
    addFileToStructure(root, file);
  }

  return sortZipStructure(root, settings);
}

/**
 * Sort files and folders alphabetically.
 * Folders appear before files.
 */
export function sortZipStructure(
  root: ZipFolderNode,
  options: ZipStructureOptions = {}
): ZipFolderNode {
  const settings = {
    ...DEFAULT_STRUCTURE_OPTIONS,
    ...options,
  };

  if (!settings.sortEntries) return root;

  const compareNames = (first: string, second: string): number => {
    return settings.caseSensitive
      ? first.localeCompare(second)
      : first.localeCompare(second, undefined, {
          sensitivity: "base",
        });
  };

  const sortChildren = (folder: ZipFolderNode): void => {
    folder.children.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "folder" ? -1 : 1;
      }

      return compareNames(a.name, b.name);
    });

    for (const child of folder.children) {
      if (child.type === "folder") {
        sortChildren(child);
      }
    }
  };

  sortChildren(root);

  return root;
}

/**
 * Find a file node by its path.
 */
export function findFile(root: ZipFolderNode, path: string): ZipFileNode | null {
  const normalized = normalizeStructurePath(path);

  const parentPath = getParentPath(normalized);
  const fileName = getPathName(normalized);

  const parent = parentPath ? findFolder(root, parentPath) : root;

  if (!parent) return null;

  const file = parent.children.find(
    (node): node is ZipFileNode => node.type === "file" && node.name === fileName
  );

  return file ?? null;
}

/**
 * Remove a file or folder from the structure.
 */
export function removeStructureEntry(root: ZipFolderNode, path: string): boolean {
  const normalized = normalizeStructurePath(path);

  if (!normalized) return false;

  const parentPath = getParentPath(normalized);
  const entryName = getPathName(normalized);

  const parent = parentPath ? findFolder(root, parentPath) : root;

  if (!parent) return false;

  const index = parent.children.findIndex((node) => node.name === entryName);

  if (index === -1) return false;

  parent.children.splice(index, 1);

  return true;
}

/**
 * Recursively collect all file nodes.
 */
export function getAllFiles(root: ZipFolderNode): ZipFileNode[] {
  const files: ZipFileNode[] = [];

  const visit = (folder: ZipFolderNode): void => {
    for (const child of folder.children) {
      if (child.type === "file") {
        files.push(child);
      } else {
        visit(child);
      }
    }
  };

  visit(root);

  return files;
}

/**
 * Recursively collect all folder nodes.
 */
export function getAllFolders(root: ZipFolderNode): ZipFolderNode[] {
  const folders: ZipFolderNode[] = [];

  const visit = (folder: ZipFolderNode): void => {
    for (const child of folder.children) {
      if (child.type === "folder") {
        folders.push(child);
        visit(child);
      }
    }
  };

  visit(root);

  return folders;
}

/**
 * Calculate ZIP structure statistics.
 */
export function getZipStructureSummary(root: ZipFolderNode): ZipStructureSummary {
  const files = getAllFiles(root);
  const folders = getAllFolders(root);

  return {
    totalFiles: files.length,
    totalFolders: folders.length,
    totalSize: files.reduce((total, file) => total + file.size, 0),
    paths: files.map((file) => file.path),
  };
}

/**
 * Convert ZIP structure into a readable tree.
 */
export function serializeZipStructure(root: ZipFolderNode, includeEmptyFolders = true): string {
  const lines: string[] = [];

  const visit = (folder: ZipFolderNode, depth: number): void => {
    const children = folder.children;

    if (!includeEmptyFolders && children.length === 0) {
      return;
    }

    for (const child of children) {
      const indentation = "  ".repeat(depth);

      if (child.type === "folder") {
        lines.push(`${indentation}${child.name}/`);
        visit(child, depth + 1);
      } else {
        lines.push(`${indentation}${child.name}`);
      }
    }
  };

  if (root.name) {
    lines.push(`${root.name}/`);
  }

  visit(root, 0);

  return lines.join("\n");
}

/**
 * Convert the structure into entries for zip-generator.ts.
 */
export function toZipFileEntries(root: ZipFolderNode): Array<{
  name: string;
  folder?: string;
  content: Blob | string | ArrayBuffer | Uint8Array;
}> {
  return getAllFiles(root).map((file) => ({
    name: file.name,
    folder: getParentPath(file.path) || undefined,
    content: file.content ?? "",
  }));
}

/**
 * Validate the entire ZIP structure.
 */
export function validateZipStructure(root: ZipFolderNode): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const visitedPaths = new Set<string>();

  const visit = (folder: ZipFolderNode): void => {
    for (const child of folder.children) {
      const normalized = normalizeStructurePath(child.path);

      if (visitedPaths.has(normalized)) {
        errors.push(`Duplicate path: ${normalized}`);
        continue;
      }

      visitedPaths.add(normalized);

      if (child.type === "folder") {
        visit(child);
      } else if (!Number.isFinite(child.size) || child.size < 0) {
        errors.push(`Invalid file size: ${child.path}`);
      }
    }
  };

  try {
    visit(root);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Invalid ZIP structure.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

const zipStructure = {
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
};

export default zipStructure;
