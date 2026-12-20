
import JSZip from "jszip";

/**
 * ZIP Test Fixtures
 *
 * Reusable fixtures for ZIP creation, extraction and validation.
 */

export const MOCK_ZIP_FILES = {
  "README.md": `# ReadmeKit

A privacy-first README toolkit.

## Features

- Markdown formatting
- DOCX conversion
- ZIP export
`,

  "package.json": JSON.stringify(
    {
      name: "readmekit-fixture",
      version: "1.0.0",
      private: true,
    },
    null,
    2
  ),

  "docs/guide.md": `# User Guide

Welcome to ReadmeKit.

## Getting Started

Upload your document and convert it to Markdown.
`,

  "docs/changelog.md": `# Changelog

## Version 1.0.0

- Initial release
`,

  "src/example.ts": `export function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
`,
};

/**
 * Create a ZIP archive containing mock files.
 */
export async function createMockZip(
  files: Record<string, string> = MOCK_ZIP_FILES
): Promise<Blob> {
  const zip = new JSZip();

  Object.entries(files).forEach(([path, content]) => {
    zip.file(path, content);
  });

  return zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: {
      level: 6,
    },
  });
}

/**
 * Create a ZIP archive and return it as a File.
 */
export async function createMockZipFile(
  name = "test-archive.zip",
  files: Record<string, string> = MOCK_ZIP_FILES
): Promise<File> {
  const blob = await createMockZip(files);

  return new File([blob], name, {
    type: "application/zip",
    lastModified: Date.now(),
  });
}

/**
 * Create an empty ZIP archive.
 */
export async function createEmptyMockZip(): Promise<Blob> {
  const zip = new JSZip();

  return zip.generateAsync({
    type: "blob",
  });
}

/**
 * Create a ZIP archive with nested directories.
 */
export async function createMockNestedZip(): Promise<Blob> {
  return createMockZip({
    "project/README.md": "# Project README",
    "project/docs/guide.md": "# Documentation",
    "project/src/index.ts": 'console.log("Hello");',
    "project/src/utils/helper.ts": "export const value = 42;",
  });
}

/**
 * Create a ZIP archive containing an empty file.
 */
export async function createMockZipWithEmptyFile(): Promise<Blob> {
  return createMockZip({
    "README.md": "# ReadmeKit",
    "empty.txt": "",
  });
}

/**
 * Create a ZIP archive containing Unicode filenames and content.
 */
export async function createMockUnicodeZip(): Promise<Blob> {
  return createMockZip({
    "README.md": "# ReadmeKit",
    "docs/こんにちは.md": "# こんにちは",
    "docs/नमस्ते.md": "# नमस्ते",
  });
}

/**
 * Extract all files from a ZIP archive.
 */
export async function extractMockZip(
  blob: Blob
): Promise<Record<string, string>> {
  const zip = await JSZip.loadAsync(blob);

  const extracted: Record<string, string> = {};

  for (const [path, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;

    extracted[path] = await entry.async("string");
  }

  return extracted;
}

/**
 * Return file paths contained in a ZIP archive.
 */
export async function getMockZipFileNames(
  blob: Blob
): Promise<string[]> {
  const zip = await JSZip.loadAsync(blob);

  return Object.entries(zip.files)
    .filter(([, entry]) => !entry.dir)
    .map(([path]) => path);
}

/**
 * Create an invalid ZIP file.
 */
export function createInvalidMockZip(): Blob {
  return new Blob(
    ["This is not a valid ZIP archive."],
    { type: "application/zip" }
  );
}

/**
 * Create a ZIP archive with a large text file.
 */
export async function createMockLargeZip(): Promise<Blob> {
  const largeContent = "ReadmeKit test content.\n".repeat(10000);

  return createMockZip({
    "README.md": largeContent,
  });
}

/**
 * ZIP fixture collection.
 */
export const MOCK_ZIP_METADATA = {
  validFileName: "test-archive.zip",
  mimeType: "application/zip",
  extension: ".zip",
  invalidFileName: "document.txt",
};
