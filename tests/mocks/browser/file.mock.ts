
import { vi } from "vitest";

/**
 * Default mock file configuration.
 */
export interface MockFileOptions {
  name?: string;
  type?: string;
  content?: string;
  lastModified?: number;
}

/**
 * Create a mock browser File.
 */
export function createMockFile(
  options: MockFileOptions = {}
): File {
  const {
    name = "test-file.txt",
    type = "text/plain",
    content = "Mock file content",
    lastModified = Date.now(),
  } = options;

  return new File([content], name, {
    type,
    lastModified,
  });
}

/**
 * Create a mock image file.
 */
export function createMockImageFile(
  name = "test-image.png"
): File {
  return createMockFile({
    name,
    type: "image/png",
    content: "mock-image-content",
  });
}

/**
 * Create a mock PDF file.
 */
export function createMockPDFFile(
  name = "test-document.pdf"
): File {
  return createMockFile({
    name,
    type: "application/pdf",
    content: "mock-pdf-content",
  });
}

/**
 * Create a mock Markdown file.
 */
export function createMockMarkdownFile(
  name = "README.md"
): File {
  return createMockFile({
    name,
    type: "text/markdown",
    content: "# Mock README\n\nMock Markdown content.",
  });
}

/**
 * Create multiple mock files.
 */
export function createMockFiles(
  count = 3,
  options: MockFileOptions = {}
): File[] {
  return Array.from({ length: count }, (_, index) => {
    return createMockFile({
      ...options,
      name:
        options.name ??
        `test-file-${index + 1}.txt`,
    });
  });
}

/**
 * Create a mock FileList.
 */
export function createMockFileList(
  files: File[]
): FileList {
  const fileList = {
    length: files.length,
    item(index: number): File | null {
      return files[index] ?? null;
    },
    [Symbol.iterator]: function* () {
      yield* files;
    },
  };

  files.forEach((file, index) => {
    Object.defineProperty(fileList, index, {
      value: file,
      enumerable: true,
    });
  });

  return fileList as FileList;
}


/**
 * Create a mock FileReader.
 *
 * Supports readAsText and readAsDataURL.
 */
export function createMockFileReader() {
  const reader = {
    result: null as string | ArrayBuffer | null,
    error: null as DOMException | null,

    readyState: FileReader.EMPTY as number,

    onload: null as ((event: ProgressEvent<FileReader>) => void) | null,
    onerror: null as ((event: ProgressEvent<FileReader>) => void) | null,
    onloadstart: null as ((event: ProgressEvent<FileReader>) => void) | null,
    onloadend: null as ((event: ProgressEvent<FileReader>) => void) | null,
    onabort: null as ((event: ProgressEvent<FileReader>) => void) | null,

    readAsText: vi.fn(async function (
      this: typeof reader,
      file: Blob
    ) {
      this.readyState = FileReader.DONE;

      try {
        this.result = await file.text();

        const event = {
          target: this,
        } as unknown as ProgressEvent<FileReader>;

        this.onload?.(event);
        this.onloadend?.(event);
      } catch (error) {
        this.error = error as DOMException;

        const event = {
          target: this,
        } as unknown as ProgressEvent<FileReader>;

        this.onerror?.(event);
        this.onloadend?.(event);
      }
    }),

    readAsDataURL: vi.fn(async function (
      this: typeof reader,
      file: Blob
    ) {
      this.readyState = FileReader.DONE;

      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        let binary = "";

        bytes.forEach((byte) => {
          binary += String.fromCharCode(byte);
        });

        const base64 = btoa(binary);

        this.result = `data:${file.type || "application/octet-stream"};base64,${base64}`;

        const event = {
          target: this,
        } as unknown as ProgressEvent<FileReader>;

        this.onload?.(event);
        this.onloadend?.(event);
      } catch (error) {
        this.error = error as DOMException;

        const event = {
          target: this,
        } as unknown as ProgressEvent<FileReader>;

        this.onerror?.(event);
        this.onloadend?.(event);
      }
    }),

    abort: vi.fn(function (this: typeof reader) {
      this.readyState = FileReader.DONE;

      const event = {
        target: this,
      } as unknown as ProgressEvent<FileReader>;

      this.onabort?.(event);
    }),
  };

  return reader;
}