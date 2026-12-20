
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseWorkerReturn<TInput, TOutput> {
  result: TOutput | null;
  error: string | null;
  isRunning: boolean;
  runWorker: (input: TInput) => void;
  terminateWorker: () => void;
  resetWorker: () => void;
}

export function useWorker<TInput, TOutput>(
  workerFactory: () => Worker
): UseWorkerReturn<TInput, TOutput> {
  const workerRef = useRef<Worker | null>(null);

  const [result, setResult] = useState<TOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const terminateWorker = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setIsRunning(false);
  }, []);

  const resetWorker = useCallback(() => {
    setResult(null);
    setError(null);
    setIsRunning(false);
  }, []);

  const runWorker = useCallback(
    (input: TInput) => {
      try {
        setError(null);
        setResult(null);
        setIsRunning(true);

        workerRef.current?.terminate();

        const worker = workerFactory();
        workerRef.current = worker;

        worker.onmessage = (event: MessageEvent<TOutput>) => {
          if (workerRef.current !== worker) return;

          setResult(event.data);
          setIsRunning(false);

          worker.terminate();
          workerRef.current = null;
        };

        worker.onerror = (event: ErrorEvent) => {
          if (workerRef.current !== worker) return;

          setError(event.message || "Worker execution failed.");
          setIsRunning(false);

          worker.terminate();
          workerRef.current = null;
        };

        worker.onmessageerror = () => {
          if (workerRef.current !== worker) return;

          setError("Unable to read the worker response.");
          setIsRunning(false);

          worker.terminate();
          workerRef.current = null;
        };

        worker.postMessage(input);
      } catch (err) {
        workerRef.current?.terminate();
        workerRef.current = null;

        setIsRunning(false);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to start the worker."
        );
      }
    },
    [workerFactory]
  );

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  return {
    result,
    error,
    isRunning,
    runWorker,
    terminateWorker,
    resetWorker,
  };
}

export default useWorker;
