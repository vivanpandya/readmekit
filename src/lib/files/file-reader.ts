
export type SupportedFileType =
  | "text"
  | "json"
  | "markdown"
  | "csv"
  | "tsv"
  | "html"
  | "docx"
  | "unknown";

export interface FileReaderOptions {
  maxFileSizeMB?: number;
  encoding?: string;
}

export interface FileReadResult {
  fileName: string;
  fileType: SupportedFileType;
  mimeType: string;
  size: number;
  content: string;
  extension: string;
}

export interface FileValidationResult {
  valid: boolean;
  error: string | null;
  extension: string;
  fileType: SupportedFileType;
}

const DEFAULT_MAX_FILE_SIZE_MB = 20;

const FILE_TYPE_MAP: Record<string, SupportedFileType> = {
  txt: "text",
  md: "markdown",
  markdown: "markdown",
  csv: "csv",
  tsv: "tsv",
  html: "html",
  htm: "html",
  json: "json",
  docx: "docx",
};

const SUPPORTED_EXTENSIONS = Object.keys(FILE_TYPE_MAP);

/**
 * Extract the file extension.
 */
export function getFileExtension(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf(".");

  if (lastDotIndex <= 0) return "";

  return fileName.slice(lastDotIndex + 1).toLowerCase();
}

/**
 * Identify the supported file type.
 */
export function detectFileType(
  fileName: string
): SupportedFileType {
  const extension = getFileExtension(fileName);

  return FILE_TYPE_MAP[extension] ?? "unknown";
}

/**
 * Validate a file before reading.
 */
export function validateFile(
  file: File,
  maxFileSizeMB = DEFAULT_MAX_FILE_SIZE_MB
): FileValidationResult {
  const extension = getFileExtension(file.name);
  const fileType = detectFileType(file.name);

  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected file is empty.",
      extension,
      fileType,
    };
  }

  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: `Unsupported file format: .${extension || "unknown"}`,
      extension,
      fileType,
    };
  }

  if (file.size > maxFileSizeMB * 1024 * 1024) {
    return {
      valid: false,
      error: `File size must be less than ${maxFileSizeMB} MB.`,
      extension,
      fileType,
    };
  }

  return {
    valid: true,
    error: null,
    extension,
    fileType,
  };
}

/**
 * Read a file as text.
 */
export function readFileAsText(
  file: File,
  encoding = "utf-8"
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Unable to read file as text."));
        return;
      }

      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(
        reader.error ?? new Error("File reading failed.")
      );
    };

    reader.onabort = () => {
      reject(new Error("File reading was cancelled."));
    };

    try {
      reader.readAsText(file, encoding);
    } catch (error) {
      reject(
        error instanceof Error
          ? error
          : new Error("Unable to start file reading.")
      );
    }
  });
}

/**
 * Read a file as an ArrayBuffer.
 */
export function readFileAsArrayBuffer(
  file: File
): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (!(reader.result instanceof ArrayBuffer)) {
        reject(new Error("Unable to read file as ArrayBuffer."));
        return;
      }

      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(
        reader.error ?? new Error("File reading failed.")
      );
    };

    reader.onabort = () => {
      reject(new Error("File reading was cancelled."));
    };

    try {
      reader.readAsArrayBuffer(file);
    } catch (error) {
      reject(
        error instanceof Error
          ? error
          : new Error("Unable to start file reading.")
      );
    }
  });
}

/**
 * Read a file as a Data URL.
 */
export function readFileAsDataURL(
  file: File
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Unable to read file as Data URL."));
        return;
      }

      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(
        reader.error ?? new Error("File reading failed.")
      );
    };

    reader.onabort = () => {
      reject(new Error("File reading was cancelled."));
    };

    try {
      reader.readAsDataURL(file);
    } catch (error) {
      reject(
        error instanceof Error
          ? error
          : new Error("Unable to start file reading.")
      );
    }
  });
}

/**
 * Read and identify a supported file.
 */
export async function readFile(
  file: File,
  options: FileReaderOptions = {}
): Promise<FileReadResult> {
  if (typeof File === "undefined" || !(file instanceof File)) {
    throw new Error("Please provide a valid file.");
  }

  const {
    maxFileSizeMB = DEFAULT_MAX_FILE_SIZE_MB,
    encoding = "utf-8",
  } = options;

  const validation = validateFile(file, maxFileSizeMB);

  if (!validation.valid) {
    throw new Error(validation.error ?? "Invalid file.");
  }

  if (validation.fileType === "docx") {
    throw new Error(
      "DOCX is a binary document. Use the DOCX converter to extract its content."
    );
  }

  const content = await readFileAsText(file, encoding);

  return {
    fileName: file.name,
    fileType: validation.fileType,
    mimeType: file.type || "text/plain",
    size: file.size,
    content,
    extension: validation.extension,
  };
}

/**
 * Read a file and return its content as a JSON object.
 */
export async function readJSONFile<T = unknown>(
  file: File,
  options: FileReaderOptions = {}
): Promise<T> {
  if (detectFileType(file.name) !== "json") {
    throw new Error("Please select a JSON file.");
  }

  const result = await readFile(file, options);

  try {
    return JSON.parse(result.content) as T;
  } catch {
    throw new Error("Invalid JSON file content.");
  }
}

/**
 * Read a Markdown file.
 */
export async function readMarkdownFile(
  file: File,
  options: FileReaderOptions = {}
): Promise<string> {
  if (detectFileType(file.name) !== "markdown") {
    throw new Error("Please select a Markdown file.");
  }

  const result = await readFile(file, options);

  return result.content;
}

/**
 * Read a plain text file.
 */
export async function readTextFile(
  file: File,
  options: FileReaderOptions = {}
): Promise<string> {
  const fileType = detectFileType(file.name);

  if (fileType !== "text") {
    throw new Error("Please select a TXT file.");
  }

  const result = await readFile(file, options);

  return result.content;
}
