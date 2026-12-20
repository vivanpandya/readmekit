
import { vi } from "vitest";

/**
 * Mock Web Worker implementation.
 */
export class MockWorker implements Worker {
  onmessage: ((event: MessageEvent) => void) | null = null;

  onmessageerror: ((event: MessageEvent) => void) | null = null;

  onerror: ((event: ErrorEvent) => void) | null = null;

  readonly postMessage = vi.fn(
    (
      _message: unknown,
      _options?: StructuredSerializeOptions | Transferable[]
    ): void => {}
  );

  readonly terminate = vi.fn((): void => {});

  private listeners = new Map<
    string,
    Set<EventListenerOrEventListenerObject>
  >();

  constructor(
    public readonly scriptURL: string | URL,
    public readonly options?: WorkerOptions
  ) {}

  addEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null
  ): void {
    if (!callback) return;

    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }

    this.listeners.get(type)!.add(callback);
  }

  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null
  ): void {
    if (!callback) return;

    this.listeners.get(type)?.delete(callback);
  }

  dispatchEvent(event: Event): boolean {
    const callbacks = this.listeners.get(event.type);

    callbacks?.forEach((callback) => {
      if (typeof callback === "function") {
        callback.call(this, event);
      } else {
        callback.handleEvent(event);
      }
    });

    if (event.type === "message") {
      this.onmessage?.(event as MessageEvent);
    }

    if (event.type === "messageerror") {
      this.onmessageerror?.(event as MessageEvent);
    }

    if (event.type === "error") {
      this.onerror?.(event as ErrorEvent);
    }

    return !event.defaultPrevented;
  }

  /**
   * Simulate a message received from the worker.
   */
  simulateMessage(data: unknown): void {
    const event = new MessageEvent("message", {
      data,
    });

    this.dispatchEvent(event);
  }

  /**
   * Simulate a worker error.
   */
  simulateError(
    message = "Mock worker error"
  ): void {
    const event = new ErrorEvent("error", {
      message,
    });

    this.dispatchEvent(event);
  }

  /**
   * Simulate a message deserialization error.
   */
  simulateMessageError(): void {
    this.dispatchEvent(
      new MessageEvent("messageerror")
    );
  }

  /**
   * Get registered event listener count.
   */
  getListenerCount(type: string): number {
    return this.listeners.get(type)?.size ?? 0;
  }
}

/**
 * Store created mock workers for assertions.
 */
export const mockWorkers: MockWorker[] = [];

/**
 * Mock Worker constructor.
 */
export class MockWorkerConstructor extends MockWorker {
  constructor(
    scriptURL: string | URL,
    options?: WorkerOptions
  ) {
    super(scriptURL, options);

    mockWorkers.push(this);
  }
}

/**
 * Install the global Worker mock.
 */
export function setupWorkerMock(): void {
  mockWorkers.length = 0;

  vi.stubGlobal("Worker", MockWorkerConstructor);
}

/**
 * Reset worker instances and mock call history.
 */
export function resetWorkerMock(): void {
  mockWorkers.forEach((worker) => {
    worker.terminate.mockClear();
    worker.postMessage.mockClear();
  });

  mockWorkers.length = 0;
}

/**
 * Restore the original Worker global.
 */
export function restoreWorkerMock(): void {
  resetWorkerMock();
  vi.unstubAllGlobals();
}