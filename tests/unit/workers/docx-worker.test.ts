
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  convertToHtml: vi.fn(),
  postMessage: vi.fn(),
}));

vi.mock("mammoth", () => ({
  default: {
    convertToHtml: mocks.convertToHtml,
  },
}));

type WorkerRequest = {
  id: string;
  file: ArrayBuffer;
};

type WorkerResponse =
  | {
      id: string;
      success: true;
      html: string;
      messages: string[];
    }
  | {
      id: string;
      success: false;
      error: string;
    };

type MockWorkerScope = {
  onmessage:
    | ((event: MessageEvent<WorkerRequest>) => void)
    | null;
  postMessage: (message: WorkerResponse) => void;
};

describe("DOCX Worker", () => {
  let workerScope: MockWorkerScope;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();

    workerScope = {
      onmessage: null,
      postMessage: mocks.postMessage,
    };

    vi.stubGlobal("self", workerScope);
  });

  it("should register an onmessage handler", async () => {
    await import("../../../src/workers/docx.worker");

    expect(workerScope.onmessage).toBeTypeOf("function");
  });

  it("should convert DOCX data into HTML successfully", async () => {
    mocks.convertToHtml.mockResolvedValue({
      value: "<h1>My README</h1>",
      messages: [],
    });

    await import("../../../src/workers/docx.worker");

    const file = new ArrayBuffer(8);

    await workerScope.onmessage!({
      data: {
        id: "request-1",
        file,
      },
    } as MessageEvent<WorkerRequest>);

    expect(mocks.convertToHtml).toHaveBeenCalledWith({
      arrayBuffer: file,
    });

    expect(mocks.postMessage).toHaveBeenCalledWith({
      id: "request-1",
      success: true,
      html: "<h1>My README</h1>",
      messages: [],
    });
  });

  it("should return conversion messages", async () => {
    mocks.convertToHtml.mockResolvedValue({
      value: "<p>Converted content</p>",
      messages: [
        { message: "Unrecognised style." },
        { message: "Unsupported formatting." },
      ],
    });

    await import("../../../src/workers/docx.worker");

    await workerScope.onmessage!({
      data: {
        id: "request-2",
        file: new ArrayBuffer(4),
      },
    } as MessageEvent<WorkerRequest>);

    expect(mocks.postMessage).toHaveBeenCalledWith({
      id: "request-2",
      success: true,
      html: "<p>Converted content</p>",
      messages: [
        "Unrecognised style.",
        "Unsupported formatting.",
      ],
    });
  });

  it("should reject invalid DOCX file data", async () => {
    await import("../../../src/workers/docx.worker");

    await workerScope.onmessage!({
      data: {
        id: "request-3",
        file: "invalid-data",
      },
    } as unknown as MessageEvent<WorkerRequest>);

    expect(mocks.convertToHtml).not.toHaveBeenCalled();

    expect(mocks.postMessage).toHaveBeenCalledWith({
      id: "request-3",
      success: false,
      error: "Invalid DOCX file data.",
    });
  });

  it("should handle DOCX conversion errors", async () => {
    mocks.convertToHtml.mockRejectedValue(
      new Error("DOCX conversion failed.")
    );

    await import("../../../src/workers/docx.worker");

    await workerScope.onmessage!({
      data: {
        id: "request-4",
        file: new ArrayBuffer(8),
      },
    } as MessageEvent<WorkerRequest>);

    expect(mocks.postMessage).toHaveBeenCalledWith({
      id: "request-4",
      success: false,
      error: "DOCX conversion failed.",
    });
  });

  it("should handle unexpected non-Error exceptions", async () => {
    mocks.convertToHtml.mockRejectedValue("Unexpected failure");

    await import("../../../src/workers/docx.worker");

    await workerScope.onmessage!({
      data: {
        id: "request-5",
        file: new ArrayBuffer(8),
      },
    } as MessageEvent<WorkerRequest>);

    expect(mocks.postMessage).toHaveBeenCalledWith({
      id: "request-5",
      success: false,
      error: "Failed to convert DOCX file.",
    });
  });

  it("should preserve the request ID when conversion fails", async () => {
    mocks.convertToHtml.mockRejectedValue(
      new Error("Invalid DOCX structure.")
    );

    await import("../../../src/workers/docx.worker");

    await workerScope.onmessage!({
      data: {
        id: "custom-request-id",
        file: new ArrayBuffer(8),
      },
    } as MessageEvent<WorkerRequest>);

    const response = mocks.postMessage.mock.calls[0][0];

    expect(response.id).toBe("custom-request-id");
    expect(response.success).toBe(false);
  });
});
