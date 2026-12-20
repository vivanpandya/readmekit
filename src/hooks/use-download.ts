
"use client";

import { useCallback, useState } from "react";

export type DownloadStatus = "idle" | "success" | "error";

export interface UseDownloadOptions {
  defaultFileName?: string;
  resetStatus?: boolean;
}

export interface UseDownloadReturn {
  download: (
    content: string | Blob,
    fileName?: string,
    mimeType?: string
  ) => boolean;
  downloadBlob: (blob: Blob, fileName?: string) => boolean;
  downloadText: (
    content: string,
    fileName?: string,
    mimeType?: string
  ) => boolean;
  status: DownloadStatus;
  error: string | null;
  isDownloading: boolean;
  reset: () => void;
}

export function useDownload({
  defaultFileName = "download",
}: UseDownloadOptions = {}): UseDownloadReturn {
  const [status, setStatus] = useState<DownloadStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  const downloadBlob = useCallback(
    (blob: Blob, fileName = defaultFileName): boolean => {
      try {
        if (!(blob instanceof Blob)) {
          throw new Error("Invalid file content.");
        }

        if (!fileName.trim()) {
          throw new Error("File name cannot be empty.");
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = fileName;
        link.style.display = "none";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Revoke after the browser has had time to start the download.
        window.setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);

        setStatus("success");
        setError(null);

        return true;
      } catch (err) {
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "Unable to download the file."
        );

        return false;
      }
    },
    [defaultFileName]
  );

  const downloadText = useCallback(
    (
      content: string,
      fileName = defaultFileName,
      mimeType = "text/plain;charset=utf-8"
    ): boolean => {
      try {
        const blob = new Blob([content], { type: mimeType });
        return downloadBlob(blob, fileName);
      } catch (err) {
        setStatus("error");
        setError(
          err instanceof Error
            ? err.message
            : "Unable to create the file."
        );

        return false;
      }
    },
    [defaultFileName, downloadBlob]
  );

  const download = useCallback(
    (
      content: string | Blob,
      fileName = defaultFileName,
      mimeType = "text/plain;charset=utf-8"
    ): boolean => {
      if (content instanceof Blob) {
        return downloadBlob(content, fileName);
      }

      return downloadText(content, fileName, mimeType);
    },
    [defaultFileName, downloadBlob, downloadText]
  );

  return {
    download,
    downloadBlob,
    downloadText,
    status,
    error,
    isDownloading: false,
    reset,
  };
}

export default useDownload;
