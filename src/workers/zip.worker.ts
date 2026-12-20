import JSZip from "jszip";

export interface ZipWorkerFile {
  path: string;
  content: string | ArrayBuffer | Uint8Array;
}

export interface ZipWorkerRequest {
  id: string;
  files: ZipWorkerFile[];
  compression?: "STORE" | "DEFLATE";
  compressionLevel?: number;
}

export interface ZipWorkerResult {
  blob: Blob;
  fileCount: number;
  size: number;
}

export type ZipWorkerResponse =
  | {
      id: string;
      success: true;
      result: ZipWorkerResult;
    }
  | {
      id: string;
      success: false;
      error: string;
    };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<ZipWorkerRequest>) => void) | null;
  postMessage: (message: ZipWorkerResponse) => void;
};

async function generateZip(request: ZipWorkerRequest): Promise<ZipWorkerResult> {
  const { files, compression = "DEFLATE", compressionLevel = 6 } = request;

  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("At least one file is required to generate a ZIP.");
  }

  const zip = new JSZip();
  const usedPaths = new Set<string>();

  for (const file of files) {
    if (!file.path || typeof file.path !== "string") {
      throw new Error("Every ZIP file must have a valid path.");
    }

    const normalizedPath = file.path.replace(/\\/g, "/").replace(/^\/+/, "");

    if (
      !normalizedPath ||
      normalizedPath
        .split("/")
        .some(
          (segment) => segment === "." || segment === ".." || /[<>:"|?*\x00-\x1F]/.test(segment)
        )
    ) {
      throw new Error(`Invalid ZIP file path: ${file.path}`);
    }

    const pathKey = normalizedPath.toLowerCase();

    if (usedPaths.has(pathKey)) {
      throw new Error(`Duplicate ZIP file path: ${normalizedPath}`);
    }

    usedPaths.add(pathKey);

    zip.file(normalizedPath, file.content);
  }

  const blob = await zip.generateAsync({
    type: "blob",
    compression,
    compressionOptions:
      compression === "DEFLATE" ? { level: Math.min(9, Math.max(1, compressionLevel)) } : undefined,
  });

  return {
    blob,
    fileCount: files.length,
    size: blob.size,
  };
}

workerScope.onmessage = async (event: MessageEvent<ZipWorkerRequest>) => {
  const { id } = event.data;

  try {
    const result = await generateZip(event.data);

    workerScope.postMessage({
      id,
      success: true,
      result,
    });
  } catch (error) {
    workerScope.postMessage({
      id,
      success: false,
      error: error instanceof Error ? error.message : "Failed to generate ZIP file.",
    });
  }
};

export {};
