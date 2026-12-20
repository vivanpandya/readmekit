import mammoth from "mammoth";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

export type DOCXImageHandling = "keep" | "placeholder" | "remove";

export interface DOCXConversionOptions {
  preserveFormatting?: boolean;
  includeImages?: boolean;
  convertTables?: boolean;
  preserveLinks?: boolean;
  preserveLists?: boolean;
  headingStyle?: "atx" | "setext";
  imageHandling?: DOCXImageHandling;
}

export interface DOCXConvertedImage {
  filename: string;
  blob: Blob;
  contentType: string;
}

export interface DOCXConversionResult {
  markdown: string;
  images: DOCXConvertedImage[];
  warnings: string[];
  wordCount: number;
  characterCount: number;
}

const DEFAULT_OPTIONS: Required<DOCXConversionOptions> = {
  preserveFormatting: true,
  includeImages: true,
  convertTables: true,
  preserveLinks: true,
  preserveLists: true,
  headingStyle: "atx",
  imageHandling: "keep",
};

const MIME_EXTENSION_MAP: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/webp": "webp",
  "image/bmp": "bmp",
};

/**
 * Generate a safe image filename.
 */
function createImageFilename(index: number, contentType: string): string {
  const extension = MIME_EXTENSION_MAP[contentType] ?? "png";

  return `image-${index + 1}.${extension}`;
}

/**
 * Convert an image data URI into a Blob.
 */
function dataUriToBlob(dataUri: string): Blob {
  const match = dataUri.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);

  if (!match) {
    throw new Error("Invalid image data URI.");
  }

  const contentType = match[1] || "application/octet-stream";

  const isBase64 = Boolean(match[2]);
  const data = match[3];

  if (isBase64) {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new Blob([bytes], {
      type: contentType,
    });
  }

  return new Blob([decodeURIComponent(data)], { type: contentType });
}

function unwrapElements(document: Document, selector: string): void {
  document.querySelectorAll(selector).forEach((element) => {
    element.replaceWith(...Array.from(element.childNodes));
  });
}

/**
 * Apply conversion settings without dropping readable document content.
 * Turndown's `remove` API removes both an element and its descendants, which
 * is unsuitable for options such as "do not preserve links".
 */
function prepareHTMLForConversion(html: string, settings: Required<DOCXConversionOptions>): string {
  if (typeof DOMParser === "undefined") {
    return html;
  }

  const document = new DOMParser().parseFromString(html, "text/html");

  if (!settings.preserveFormatting) {
    unwrapElements(document, "strong, b, em, i, del, s, strike");
  }

  if (!settings.preserveLinks) {
    unwrapElements(document, "a");
  }

  if (!settings.preserveLists) {
    document.querySelectorAll("li").forEach((item) => {
      const text = item.textContent?.trim() ?? "";
      item.replaceWith(document.createTextNode(`${text}\n`));
    });
    unwrapElements(document, "ul, ol");
  }

  if (!settings.convertTables) {
    document.querySelectorAll("table").forEach((table) => {
      const text = Array.from(table.querySelectorAll("tr"))
        .map((row) =>
          Array.from(row.querySelectorAll("th, td"))
            .map((cell) => cell.textContent?.trim() ?? "")
            .join(" | ")
        )
        .filter(Boolean)
        .join("\n");

      table.replaceWith(document.createTextNode(text));
    });
  }

  if (!settings.includeImages || settings.imageHandling === "remove") {
    document.querySelectorAll("img").forEach((image) => image.remove());
  }

  return document.body.innerHTML;
}

/**
 * Convert DOCX content into Markdown.
 */
export async function convertDOCXToMarkdown(
  file: File,
  options: DOCXConversionOptions = {}
): Promise<DOCXConversionResult> {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (typeof File === "undefined" || !(file instanceof File)) {
    throw new Error("Please provide a valid DOCX file.");
  }

  const validation = validateDOCXFile(file);

  if (!validation.valid) {
    throw new Error(validation.error ?? "Invalid DOCX file.");
  }

  const arrayBuffer = await file.arrayBuffer();

  const images: DOCXConvertedImage[] = [];
  const warnings: string[] = [];

  let imageIndex = 0;

  const imageHandler = mammoth.images.imgElement(async (image) => {
    imageIndex++;

    const imageData = await image.read("base64");
    const contentType = image.contentType || "image/png";
    const filename = createImageFilename(imageIndex - 1, contentType);

    if (!settings.includeImages || settings.imageHandling === "remove") {
      return {
        src: "",
        alt: "",
      };
    }

    if (settings.imageHandling === "placeholder") {
      return {
        src: `images/${filename}`,
        alt: filename,
      };
    }

    const blob = dataUriToBlob(`data:${contentType};base64,${imageData}`);

    images.push({
      filename,
      blob,
      contentType,
    });

    return {
      src: `images/${filename}`,
      alt: filename,
    };
  });

  const mammothResult = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      convertImage: imageHandler,
    }
  );

  warnings.push(...mammothResult.messages.map((message) => message.message));

  const turndown = new TurndownService({
    headingStyle: settings.headingStyle,
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    strongDelimiter: "**",
    emDelimiter: "*",
  });

  turndown.use(gfm);

  let markdown = turndown.turndown(prepareHTMLForConversion(mammothResult.value, settings));

  markdown = markdown.replace(/\n{3,}/g, "\n\n").trim();

  const words = markdown.match(/\S+/g) ?? [];

  return {
    markdown: markdown ? `${markdown}\n` : "",
    images,
    warnings,
    wordCount: words.length,
    characterCount: markdown.length,
  };
}

/**
 * Convert a DOCX file into a Markdown Blob.
 */
export async function convertDOCXToMarkdownBlob(
  file: File,
  options: DOCXConversionOptions = {}
): Promise<Blob> {
  const result = await convertDOCXToMarkdown(file, options);

  return new Blob([result.markdown], {
    type: "text/markdown;charset=utf-8",
  });
}

/**
 * Validate a DOCX file.
 */
export function validateDOCXFile(
  file: File,
  maxSizeMB = 20
): { valid: boolean; error: string | null } {
  if (typeof File === "undefined" || !(file instanceof File)) {
    return {
      valid: false,
      error: "Please provide a valid DOCX file.",
    };
  }

  if (!Number.isFinite(maxSizeMB) || maxSizeMB <= 0) {
    return {
      valid: false,
      error: "The DOCX size limit must be greater than zero.",
    };
  }

  if (!file.name.toLowerCase().endsWith(".docx")) {
    return {
      valid: false,
      error: "Only .docx files are supported.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected file is empty.",
    };
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    return {
      valid: false,
      error: `File size must be less than ${maxSizeMB} MB.`,
    };
  }

  return {
    valid: true,
    error: null,
  };
}

export default convertDOCXToMarkdown;
