
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

export interface HTMLConversionOptions {
  headingStyle?: "atx" | "setext";
  bulletListMarker?: "-" | "*" | "+";
  codeBlockStyle?: "indented" | "fenced";
  preserveLinks?: boolean;
  preserveImages?: boolean;
  preserveTables?: boolean;
  preserveFormatting?: boolean;
  removeScripts?: boolean;
  removeStyles?: boolean;
  removeComments?: boolean;
  sanitizeHTML?: boolean;
}

export interface HTMLConversionResult {
  markdown: string;
  wordCount: number;
  characterCount: number;
  headings: number;
  links: number;
  images: number;
}

const DEFAULT_OPTIONS: Required<HTMLConversionOptions> = {
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
  preserveLinks: true,
  preserveImages: true,
  preserveTables: true,
  preserveFormatting: true,
  removeScripts: true,
  removeStyles: true,
  removeComments: true,
  sanitizeHTML: true,
};

/**
 * Remove unwanted HTML elements and comments.
 */
export function cleanHTML(
  html: string,
  options: HTMLConversionOptions = {}
): string {
  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (typeof DOMParser === "undefined") {
    throw new Error("HTML conversion requires a browser environment.");
  }

  const parser = new DOMParser();
  const document = parser.parseFromString(html, "text/html");

  if (settings.removeScripts) {
    document
      .querySelectorAll("script, iframe, object, embed")
      .forEach((element) => element.remove());
  }

  if (settings.removeStyles) {
    document
      .querySelectorAll("style, link[rel='stylesheet']")
      .forEach((element) => element.remove());

    document.querySelectorAll("[style]").forEach((element) => {
      element.removeAttribute("style");
    });
  }

  if (settings.removeComments) {
    const walker = document.createTreeWalker(
      document.body,
      128
    );

    const comments: Comment[] = [];
    let currentNode = walker.nextNode();

    while (currentNode) {
      comments.push(currentNode as Comment);
      currentNode = walker.nextNode();
    }

    comments.forEach((comment) => comment.remove());
  }

  if (!settings.preserveLinks) {
    document.querySelectorAll("a").forEach((link) => {
      link.replaceWith(
        document.createTextNode(link.textContent ?? "")
      );
    });
  }

  if (!settings.preserveImages) {
    document.querySelectorAll("img").forEach((image) => {
      image.remove();
    });
  }

  if (!settings.preserveTables) {
    document.querySelectorAll("table").forEach((table) => {
      table.replaceWith(
        document.createTextNode(table.textContent ?? "")
      );
    });
  }

  if (!settings.preserveFormatting) {
    document
      .querySelectorAll("strong, b, em, i, del, s, strike")
      .forEach((element) => {
        element.replaceWith(
          document.createTextNode(element.textContent ?? "")
        );
      });
  }

  if (settings.sanitizeHTML) {
    document
      .querySelectorAll("*")
      .forEach((element) => {
        Array.from(element.attributes).forEach((attribute) => {
          const name = attribute.name.toLowerCase();
          const value = attribute.value.trim().toLowerCase();

          if (name.startsWith("on")) {
            element.removeAttribute(attribute.name);
          }

          if (
            ["href", "src", "xlink:href", "formaction"].includes(name) &&
            /^(javascript|vbscript|data):/.test(value)
          ) {
            element.removeAttribute(attribute.name);
          }
        });
      });
  }

  return document.body.innerHTML;
}

/**
 * Convert HTML into Markdown.
 */
export function convertHTMLToMarkdown(
  html: string,
  options: HTMLConversionOptions = {}
): HTMLConversionResult {
  if (!html.trim()) {
    return {
      markdown: "",
      wordCount: 0,
      characterCount: 0,
      headings: 0,
      links: 0,
      images: 0,
    };
  }

  const settings = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const cleanedHTML = cleanHTML(html, settings);

  const turndown = new TurndownService({
    headingStyle: settings.headingStyle,
    bulletListMarker: settings.bulletListMarker,
    codeBlockStyle: settings.codeBlockStyle,
    emDelimiter: "*",
    strongDelimiter: "**",
  });

  turndown.use(gfm);

  let markdown = turndown.turndown(cleanedHTML);

  markdown = markdown
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const words = markdown.match(/\S+/g) ?? [];

  const document = new DOMParser().parseFromString(
    cleanedHTML,
    "text/html"
  );

  return {
    markdown: markdown ? `${markdown}\n` : "",
    wordCount: words.length,
    characterCount: markdown.length,
    headings: document.querySelectorAll(
      "h1, h2, h3, h4, h5, h6"
    ).length,
    links: document.querySelectorAll("a").length,
    images: document.querySelectorAll("img").length,
  };
}

/**
 * Convert an HTML string into a Markdown Blob.
 */
export function convertHTMLToMarkdownBlob(
  html: string,
  options: HTMLConversionOptions = {}
): Blob {
  const result = convertHTMLToMarkdown(html, options);

  return new Blob([result.markdown], {
    type: "text/markdown;charset=utf-8",
  });
}

/**
 * Extract plain text from HTML.
 */
export function extractHTMLText(html: string): string {
  if (typeof DOMParser === "undefined") {
    throw new Error("HTML parsing requires a browser environment.");
  }

  const parser = new DOMParser();
  const document = parser.parseFromString(html, "text/html");

  document
    .querySelectorAll("script, style, noscript")
    .forEach((element) => element.remove());

  return document.body.textContent?.trim() ?? "";
}

/**
 * Validate HTML content.
 */
export function validateHTML(html: string): {
  valid: boolean;
  error: string | null;
} {
  if (typeof html !== "string") {
    return {
      valid: false,
      error: "HTML content must be a string.",
    };
  }

  if (!html.trim()) {
    return {
      valid: false,
      error: "HTML content cannot be empty.",
    };
  }

  if (typeof DOMParser === "undefined") {
    return {
      valid: false,
      error: "HTML validation requires a browser environment.",
    };
  }

  try {
    const parser = new DOMParser();
    const document = parser.parseFromString(
      html,
      "text/html"
    );

    if (!document.body) {
      return {
        valid: false,
        error: "Unable to parse HTML content.",
      };
    }

    return {
      valid: true,
      error: null,
    };
  } catch {
    return {
      valid: false,
      error: "Invalid HTML content.",
    };
  }
}

export default convertHTMLToMarkdown;