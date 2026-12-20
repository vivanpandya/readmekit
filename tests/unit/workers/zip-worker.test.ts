
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  file: vi.fn(),
  generateAsync: vi.fn(),
}));

vi.mock("jszip", () => ({
  default: class MockJSZip {
    file = mocks.file;
    generateAsync = mocks.generateAsync;
  },
}));

interface ZipWorkerRequest {
  id: string;
  files: Array<{
    path: string;
    content: string | ArrayBuffer | Uint8Array;
  }>;
  compression?: "STORE" | "DEFLATE";
  compressionLevel?: number;
}

describe("ZIP Worker", () => {
  let workerScope: {
    onmessage: ((event: MessageEvent<ZipWorkerRequest>) => void | Promise<void>) | null;
    postMessage: ReturnType<typeof vi.fn>;
  };

  const mockBlob = new Blob(["mock ZIP data"]);

  beforeEach(async () => {
    vi.resetModules();
    vi.clearAllMocks();

    mocks.generateAsync.mockResolvedValue(mockBlob);

    workerScope = {
      onmessage: null,
      postMessage: vi.fn(),
    };

    vi.stubGlobal("self", workerScope);

    await import("@/workers/zip.worker");
  });

  it("should register an onmessage handler", () => {
    expect(workerScope.onmessage).toBeTypeOf("function");
  });

  it("should generate a ZIP file successfully", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-1",
        files: [
          { path: "README.md", content: "# My Project" },
          { path: "src/index.ts", content: "console.log('Hello');" },
        ],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.file).toHaveBeenCalledTimes(2);

    expect(mocks.file).toHaveBeenCalledWith(
      "README.md",
      "# My Project"
    );

    expect(mocks.file).toHaveBeenCalledWith(
      "src/index.ts",
      "console.log('Hello');"
    );

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-1",
      success: true,
      result: {
        blob: mockBlob,
        fileCount: 2,
        size: mockBlob.size,
      },
    });
  });

  it("should use DEFLATE compression by default", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-2",
        files: [{ path: "README.md", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.generateAsync).toHaveBeenCalledWith({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: {
        level: 6,
      },
    });
  });

  it("should support STORE compression", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-3",
        files: [{ path: "README.md", content: "Hello" }],
        compression: "STORE",
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.generateAsync).toHaveBeenCalledWith({
      type: "blob",
      compression: "STORE",
      compressionOptions: undefined,
    });
  });

  it("should support a custom compression level", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-4",
        files: [{ path: "README.md", content: "Hello" }],
        compression: "DEFLATE",
        compressionLevel: 9,
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.generateAsync).toHaveBeenCalledWith({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: {
        level: 9,
      },
    });
  });

  it("should clamp compression level to a minimum of 1", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-5",
        files: [{ path: "README.md", content: "Hello" }],
        compressionLevel: 0,
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.generateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        compressionOptions: { level: 1 },
      })
    );
  });

  it("should clamp compression level to a maximum of 9", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-6",
        files: [{ path: "README.md", content: "Hello" }],
        compressionLevel: 15,
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.generateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        compressionOptions: { level: 9 },
      })
    );
  });

  it("should normalize Windows-style file paths", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-7",
        files: [
          { path: "src\\components\\App.tsx", content: "export {};" },
        ],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.file).toHaveBeenCalledWith(
      "src/components/App.tsx",
      "export {};"
    );
  });

  it("should remove leading slashes from file paths", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-8",
        files: [{ path: "/src/README.md", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(mocks.file).toHaveBeenCalledWith(
      "src/README.md",
      "Hello"
    );
  });

    it("should reject an empty files array", async () => {
    await workerScope.onmessage!({
        data: {
        id: "request-9",
        files: [] as ZipWorkerRequest["files"],
        },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
        id: "request-9",
        success: false,
        error: "At least one file is required to generate a ZIP.",
    });

    expect(mocks.generateAsync).not.toHaveBeenCalled();
    });

  it("should reject an empty file path", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-10",
        files: [{ path: "", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-10",
      success: false,
      error: "Every ZIP file must have a valid path.",
    });
  });

  it("should reject a path containing only slashes", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-11",
        files: [{ path: "///", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-11",
      success: false,
      error: "Invalid ZIP file path: ///",
    });
  });

  it.each([
    "../README.md",
    "src/../README.md",
    "./README.md",
    "src/./README.md",
  ])("should reject unsafe file path: %s", async (path) => {
    await workerScope.onmessage!({
      data: {
        id: "request-12",
        files: [{ path, content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-12",
      success: false,
      error: `Invalid ZIP file path: ${path}`,
    });
  });

  it("should reject duplicate file paths", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-13",
        files: [
          { path: "README.md", content: "First version" },
          { path: "README.md", content: "Second version" },
        ],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-13",
      success: false,
      error: "Duplicate ZIP file path: README.md",
    });
  });

  it("should detect duplicate paths after normalization", async () => {
    await workerScope.onmessage!({
      data: {
        id: "request-14",
        files: [
          { path: "src\\README.md", content: "First" },
          { path: "src/README.md", content: "Second" },
        ],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-14",
      success: false,
      error: "Duplicate ZIP file path: src/README.md",
    });
  });

  it("should preserve the request ID when ZIP generation fails", async () => {
    mocks.generateAsync.mockRejectedValueOnce(
      new Error("ZIP generation failed.")
    );

    await workerScope.onmessage!({
      data: {
        id: "request-15",
        files: [{ path: "README.md", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-15",
      success: false,
      error: "ZIP generation failed.",
    });
  });

  it("should handle unexpected non-Error exceptions", async () => {
    mocks.generateAsync.mockRejectedValueOnce("Unexpected failure");

    await workerScope.onmessage!({
      data: {
        id: "request-16",
        files: [{ path: "README.md", content: "Hello" }],
      },
    } as MessageEvent<ZipWorkerRequest>);

    expect(workerScope.postMessage).toHaveBeenCalledWith({
      id: "request-16",
      success: false,
      error: "Failed to generate ZIP file.",
    });
  });
});
