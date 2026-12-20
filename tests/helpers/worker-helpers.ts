
import { vi } from "vitest";

/**
 * Common worker message structure.
 */
export interface WorkerMessage<T = unknown> {
  type: string;
  payload?: T;
  id?: string;
}

/**
 * Worker response structure.
 */
export interface WorkerResponse<T = unknown> {
  type: string;
  payload?: T;
  id?: string;
  success?: boolean;
  error?: string;
}

/**
 * Options for creating a mock worker.
 */
export interface MockWorkerOptions {
  onPostMessage?: (message: unknown) => void;
}

/**
 * Mock worker instance and helper methods.
 */
export interface MockWorkerInstance {
  worker: Worker;
  postMessage: ReturnType<typeof vi.fn>;
  terminate: ReturnType<typeof vi.fn>;
  emitMessage: (data: unknown) => void;
  emitError: (message?: string) => void;
  emitMessageError: () => void;
  getPostedMessages: () => unknown[];
}

/**
 * Creates a mock Web Worker.
 *
 * Useful for testing components and utilities that communicate
 * with dedicated workers.
 */
export function createMockWorker(
  options: MockWorkerOptions = {}
): MockWorkerInstance {
  const eventTarget = new EventTarget();

  let onmessage: ((event: MessageEvent) => void) | null = null;
  let onerror: ((event: ErrorEvent) => void) | null = null;
  let onmessageerror: ((event: MessageEvent) => void) | null = null;

  const postedMessages: unknown[] = [];

  const postMessage = vi.fn((message: unknown) => {
    postedMessages.push(message);
    options.onPostMessage?.(message);
  });

  const terminate = vi.fn();

  const mockWorker = {
    postMessage,
    terminate,

    addEventListener: eventTarget.addEventListener.bind(eventTarget),
    removeEventListener: eventTarget.removeEventListener.bind(eventTarget),
    dispatchEvent: eventTarget.dispatchEvent.bind(eventTarget),

    get onmessage() {
      return onmessage;
    },

    set onmessage(handler) {
      onmessage = handler;
    },

    get onerror() {
      return onerror;
    },

    set onerror(handler) {
      onerror = handler;
    },

    get onmessageerror() {
      return onmessageerror;
    },

    set onmessageerror(handler) {
      onmessageerror = handler;
    },
  } as unknown as Worker;

  const emitMessage = (data: unknown) => {
    const event = new MessageEvent("message", { data });

    eventTarget.dispatchEvent(event);
    onmessage?.(event);
  };

  const emitError = (message = "Mock worker error") => {
    const event = new ErrorEvent("error", { message });

    eventTarget.dispatchEvent(event);
    onerror?.(event);
  };

  const emitMessageError = () => {
    const event = new MessageEvent("messageerror");

    eventTarget.dispatchEvent(event);
    onmessageerror?.(event);
  };

  return {
    worker: mockWorker,
    postMessage,
    terminate,
    emitMessage,
    emitError,
    emitMessageError,
    getPostedMessages: () => [...postedMessages],
  };
}

/**
 * Creates a mock Worker constructor.
 *
 * Use this when application code creates workers with `new Worker()`.
 */
export function createMockWorkerConstructor(
  options: MockWorkerOptions = {}
) {
  const instances: MockWorkerInstance[] = [];

  const MockWorkerConstructor = vi.fn(() => {
    const instance = createMockWorker(options);

    instances.push(instance);

    return instance.worker;
  });

  return {
    WorkerConstructor: MockWorkerConstructor,
    instances,
    getLatestWorker: () => instances.at(-1) ?? null,
  };
}

/**
 * Creates a successful worker response.
 */
export function createWorkerSuccessResponse<T>(
  payload: T,
  type = "SUCCESS",
  id?: string
): WorkerResponse<T> {
  return {
    type,
    payload,
    success: true,
    ...(id ? { id } : {}),
  };
}

/**
 * Creates a failed worker response.
 */
export function createWorkerErrorResponse(
  error: string,
  type = "ERROR",
  id?: string
): WorkerResponse<never> {
  return {
    type,
    error,
    success: false,
    ...(id ? { id } : {}),
  };
}

/**
 * Waits for a worker message matching a condition.
 */

export function waitForWorkerMessage<T = unknown>(
  worker: Worker,
  options: {
    timeout?: number;
    predicate?: (data: T) => boolean;
  } = {}
): Promise<T> {
  const timeout = options.timeout ?? 5000;
  const predicate = options.predicate ?? (() => true);

  return new Promise<T>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
    };

    const handleMessage = (event: MessageEvent<T>) => {
      if (!predicate(event.data)) return;

      cleanup();
      resolve(event.data);
    };

    const handleError = (event: Event) => {
      cleanup();

      const errorEvent = event as ErrorEvent;

      reject(
        new Error(errorEvent.message || "Worker emitted an error.")
      );
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(
        new Error(`Worker message timed out after ${timeout}ms.`)
      );
    }, timeout);

    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);
  });
}


/**
 * Sends a message to a worker.
 */
export function sendWorkerMessage<T>(
  worker: Worker,
  message: T,
  transfer?: Transferable[]
): void {
  if (transfer) {
    worker.postMessage(message, transfer);
  } else {
    worker.postMessage(message);
  }
}

/**
 * Dispatches a simulated message event.
 */
export function dispatchWorkerMessage<T>(
  worker: Worker,
  data: T
): void {
  worker.dispatchEvent(
    new MessageEvent("message", { data })
  );
}

/**
 * Dispatches a simulated worker error event.
 */
export function dispatchWorkerError(
  worker: Worker,
  message = "Mock worker error"
): void {
  worker.dispatchEvent(
    new ErrorEvent("error", { message })
  );
}

/**
 * Dispatches a simulated message deserialization error.
 */
export function dispatchWorkerMessageError(worker: Worker): void {
  worker.dispatchEvent(new MessageEvent("messageerror"));
}

/**
 * Terminates a worker safely.
 */
export function terminateWorker(worker: Worker | null | undefined): void {
  worker?.terminate();
}

/**
 * Checks whether a worker response represents success.
 */
export function isWorkerResponseSuccessful(
  response: WorkerResponse
): boolean {
  return response.success === true && !response.error;
}

/**
 * Extracts a readable worker error message.
 */
export function getWorkerErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "An unknown worker error occurred.";
}

/**
 * Waits for a worker to complete a task.
 *
 * Sends the request and waits for a matching response.
 */
export async function executeWorkerTask<TRequest, TResponse>(
  worker: Worker,
  request: TRequest,
  options: {
    timeout?: number;
    predicate?: (data: TResponse) => boolean;
    transfer?: Transferable[];
  } = {}
): Promise<TResponse> {
  const responsePromise = waitForWorkerMessage<TResponse>(worker, {
    timeout: options.timeout,
    predicate: options.predicate,
  });

  sendWorkerMessage(worker, request, options.transfer);

  return responsePromise;
}

/**
 * Creates a mock transferable ArrayBuffer.
 */
export function createMockArrayBuffer(
  size = 16
): ArrayBuffer {
  if (!Number.isInteger(size) || size < 0) {
    throw new Error("ArrayBuffer size must be a non-negative integer.");
  }

  return new ArrayBuffer(size);
}

/**
 * Creates a mock Uint8Array.
 */
export function createMockUint8Array(
  values: number[] = [1, 2, 3, 4]
): Uint8Array {
  return new Uint8Array(values);
}

/**
 * Creates a mock worker payload with an operation ID.
 */
export function createWorkerRequest<T>(
  type: string,
  payload: T,
  id = "test-worker-request"
): WorkerMessage<T> {
  return {
    type,
    payload,
    id,
  };
}

/**
 * Flushes queued microtasks.
 */
export async function flushWorkerMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

/**
 * Creates a worker response handler for tests.
 */
export function createWorkerResponseHandler<T>(
  mockWorker: MockWorkerInstance,
  response: T
): void {
  mockWorker.emitMessage(response);
}
