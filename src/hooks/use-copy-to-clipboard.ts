
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "success" | "error";

export interface UseCopyToClipboardOptions {
  resetDelay?: number;
}

export interface UseCopyToClipboardReturn {
  copy: (text: string) => Promise<boolean>;
  status: CopyStatus;
  error: string | null;
  copied: boolean;
  reset: () => void;
}

export function useCopyToClipboard({
  resetDelay = 2000,
}: UseCopyToClipboardOptions = {}): UseCopyToClipboardReturn {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setStatus("idle");
    setError(null);
  }, []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (typeof text !== "string") {
        setStatus("error");
        setError("Invalid text provided.");
        return false;
      }

      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error("Clipboard API is not supported.");
        }

        await navigator.clipboard.writeText(text);

        setStatus("success");
        setError(null);

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        if (resetDelay > 0) {
          timeoutRef.current = setTimeout(() => {
            setStatus("idle");
            timeoutRef.current = null;
          }, resetDelay);
        }

        return true;
      } catch (err) {
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "Failed to copy text."
        );

        return false;
      }
    },
    [resetDelay]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    copy,
    status,
    error,
    copied: status === "success",
    reset,
  };
}

export default useCopyToClipboard;
