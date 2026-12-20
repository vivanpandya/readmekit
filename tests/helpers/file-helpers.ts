
import { expect, type Download, type Page } from "@playwright/test";
import {
  mkdtemp,
  mkdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import os from "node:os";

/**
 * Supported test file types.
 */
export type TestFileType =
  | "markdown"
  | "docx"
  | "csv"
  | "json"
  | "text"
  | "zip";

/**
 * Test file metadata.
 */
export interface TestFileOptions {
  name?: string;
  content?: string | Buffer;
  extension?: string;
  mimeType?: string;
}

/**
 * File upload options.
 */
export interface FileUploadOptions {
  inputSelector?: string;
  filePath: string;
  expectedFileName?: string;
}

/**
 * Download verification options.
 */
export interface DownloadVerificationOptions {
  download: Download;
  expectedExtension?: string;
  expectedFileName?: string;
  outputDirectory?: string;
  expectedMinimumSize?: number;
}

/**
 * Default MIME types.
 */
export const TEST_FILE_MIME_TYPES: Record<TestFileType, string> = {
  markdown: "text/markdown",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  csv: "text/csv",
  json: "application/json",
  text: "text/plain",
  zip: "application/zip",
};

/**
 * Default fixture contents.
 */
export const TEST_FILE_CONTENTS: Record<TestFileType, string> = {
  markdown: "# ReadmeKit\n\nA privacy-first README toolkit.",
  docx: "",
  csv: "Name,Role\nVivan,Developer",
  json: JSON.stringify(
    {
      name: "ReadmeKit",
      description: "A privacy-first README toolkit.",
    },
    null,
    2
  ),
  text: "ReadmeKit file testing fixture.",
  zip: "",
};

/**
 * Creates a temporary directory for file tests.
 */
export async function createTempDirectory(
  prefix = "readmekit-test-"
): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), prefix));
}

/**
 * Creates a test file with the provided content.
 */
export async function createTestFile(
  directory: string,
  options: TestFileOptions
): Promise<string> {
  await mkdir(directory, { recursive: true });

  const fileName = options.name ?? "test-file";
  const extension = options.extension ?? ".md";

  const normalizedExtension = extension.startsWith(".")
    ? extension
    : `.${extension}`;

  const filePath = path.join(
    directory,
    `${fileName}${normalizedExtension}`
  );

  const content = options.content ?? "";

  await writeFile(filePath, content);

  return filePath;
}

/**
 * Creates a test file using a predefined file type.
 */
export async function createTypedTestFile(
  directory: string,
  type: TestFileType,
  name?: string
): Promise<string> {
  const extensions: Record<TestFileType, string> = {
    markdown: ".md",
    docx: ".docx",
    csv: ".csv",
    json: ".json",
    text: ".txt",
    zip: ".zip",
  };

  return createTestFile(directory, {
    name: name ?? `sample-${type}`,
    extension: extensions[type],
    content: TEST_FILE_CONTENTS[type],
  });
}

/**
 * Creates a valid empty file of a specified size.
 */
export async function createFileWithSize(
  filePath: string,
  sizeInBytes: number,
  fillByte = 0x20
): Promise<string> {
  if (!Number.isSafeInteger(sizeInBytes) || sizeInBytes < 0) {
    throw new Error("File size must be a non-negative safe integer.");
  }

  if (!Number.isInteger(fillByte) || fillByte < 0 || fillByte > 255) {
    throw new Error("Fill byte must be an integer between 0 and 255.");
  }

  await mkdir(path.dirname(filePath), { recursive: true });

  const buffer = Buffer.alloc(sizeInBytes, fillByte);

  await writeFile(filePath, buffer);

  return filePath;
}

/**
 * Reads a test file as UTF-8 text.
 */
export async function readTestFile(filePath: string): Promise<string> {
  return readFile(filePath, "utf-8");
}

/**
 * Reads a test file as a Buffer.
 */
export async function readTestFileBuffer(
  filePath: string
): Promise<Buffer> {
  return readFile(filePath);
}

/**
 * Returns file size in bytes.
 */
export async function getFileSize(filePath: string): Promise<number> {
  const fileStats = await stat(filePath);

  if (!fileStats.isFile()) {
    throw new Error(`Path is not a file: ${filePath}`);
  }

  return fileStats.size;
}

/**
 * Converts bytes into a readable size.
 */
export function formatFileSize(sizeInBytes: number): string {
  if (!Number.isFinite(sizeInBytes) || sizeInBytes < 0) {
    throw new Error("File size must be a non-negative number.");
  }

  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(2)} KB`;
  }

  if (sizeInBytes < 1024 * 1024 * 1024) {
    return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${(sizeInBytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * Returns the file extension.
 */
export function getFileExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

/**
 * Checks whether a file has an allowed extension.
 */
export function hasAllowedExtension(
  filePath: string,
  allowedExtensions: string[]
): boolean {
  const extension = getFileExtension(filePath);

  return allowedExtensions.some(
    (allowed) => allowed.toLowerCase() === extension
  );
}

/**
 * Checks whether a file exists.
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    const fileStats = await stat(filePath);
    return fileStats.isFile();
  } catch {
    return false;
  }
}

/**
 * Uploads a file through a Playwright file input.
 */
export async function uploadTestFile(
  page: Page,
  options: FileUploadOptions
): Promise<void> {
  const input = options.inputSelector
    ? page.locator(options.inputSelector)
    : page.locator('input[type="file"]');

  await expect(input).toHaveCount(1);

  await input.setInputFiles(options.filePath);

  if (options.expectedFileName) {
    await expect(
      page.getByText(options.expectedFileName)
    ).toBeVisible();
  }
}

/**
 * Uploads multiple files through a Playwright file input.
 */
export async function uploadMultipleTestFiles(
  page: Page,
  filePaths: string[],
  inputSelector = 'input[type="file"]'
): Promise<void> {
  const input = page.locator(inputSelector);

  await expect(input).toHaveCount(1);

  await input.setInputFiles(filePaths);
}

/**
 * Verifies a downloaded file and saves it to disk.
 */
export async function verifyDownload(
  options: DownloadVerificationOptions
): Promise<string> {
  const {
    download,
    expectedExtension,
    expectedFileName,
    outputDirectory,
    expectedMinimumSize = 1,
  } = options;

  const fileName = download.suggestedFilename();

  expect(fileName).toBeTruthy();

  if (expectedFileName) {
    expect(fileName).toBe(expectedFileName);
  }

  if (expectedExtension) {
    expect(getFileExtension(fileName)).toBe(
      expectedExtension.startsWith(".")
        ? expectedExtension.toLowerCase()
        : `.${expectedExtension.toLowerCase()}`
    );
  }

  const directory = outputDirectory ?? await createTempDirectory();

  await mkdir(directory, { recursive: true });

  const filePath = path.join(directory, path.basename(fileName));

  await download.saveAs(filePath);

  const size = await getFileSize(filePath);

  expect(size).toBeGreaterThanOrEqual(expectedMinimumSize);

  return filePath;
}

/**
 * Verifies downloaded text content.
 */
export async function verifyDownloadedText(
  filePath: string,
  expectedContent: string[]
): Promise<string> {
  const content = await readTestFile(filePath);

  for (const expected of expectedContent) {
    expect(content).toContain(expected);
  }

  return content;
}

/**
 * Verifies a file against a maximum size.
 */
export async function verifyFileSize(
  filePath: string,
  maximumSizeInBytes: number
): Promise<void> {
  const actualSize = await getFileSize(filePath);

  expect(actualSize).toBeLessThanOrEqual(maximumSizeInBytes);
}

/**
 * Deletes a file or directory recursively.
 */
export async function cleanupTestFiles(
  filePath: string
): Promise<void> {
  await rm(filePath, {
    recursive: true,
    force: true,
  });
}

/**
 * Creates a temporary file and returns its path with a cleanup function.
 */
export async function withTempFile(
  options: TestFileOptions
): Promise<{
  filePath: string;
  directory: string;
  cleanup: () => Promise<void>;
}> {
  const directory = await createTempDirectory();
  const filePath = await createTestFile(directory, options);

  return {
    filePath,
    directory,
    cleanup: () => cleanupTestFiles(directory),
  };
}
