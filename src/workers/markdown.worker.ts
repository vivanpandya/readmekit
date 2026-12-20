
export type MarkdownWorkerRequest = {
  id: string;
  markdown: string;
};

export interface MarkdownHeading {
  level: number;
  text: string;
  line: number;
}

export interface MarkdownLink {
  text: string;
  url: string;
}

export interface MarkdownImage {
  alt: string;
  url: string;
}

export interface MarkdownWorkerResult {
  wordCount: number;
  characterCount: number;
  lineCount: number;
  headingCount: number;
  linkCount: number;
  imageCount: number;
  codeBlockCount: number;
  headings: MarkdownHeading[];
  links: MarkdownLink[];
  images: MarkdownImage[];
}

export type MarkdownWorkerResponse =
  | {
      id: string;
      success: true;
      result: MarkdownWorkerResult;
    }
  | {
      id: string;
      success: false;
      error: string;
    };

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<MarkdownWorkerRequest>) => void) | null;
  postMessage: (message: MarkdownWorkerResponse) => void;
};

function analyzeMarkdown(markdown: string): MarkdownWorkerResult {
  const lines = markdown.split(/\r?\n/);

  const headings: MarkdownHeading[] = [];
  const links: MarkdownLink[] = [];
  const images: MarkdownImage[] = [];

  let insideCodeBlock = false;
  let codeBlockCount = 0;

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();

    // Detect fenced code blocks.
    if (/^(```|~~~)/.test(trimmedLine)) {
      if (!insideCodeBlock) {
        codeBlockCount += 1;
      }

      insideCodeBlock = !insideCodeBlock;
      return;
    }

    // Ignore Markdown syntax inside code blocks.
    if (insideCodeBlock) return;

    // Extract ATX headings.
    const headingMatch = trimmedLine.match(/^(#{1,6})\s+(.+?)\s*#*$/);

    if (headingMatch) {
      headings.push({
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        line: index + 1,
      });
    }

    // Extract images.
    const imageRegex = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
    let imageMatch: RegExpExecArray | null;

    while ((imageMatch = imageRegex.exec(line)) !== null) {
      images.push({
        alt: imageMatch[1],
        url: imageMatch[2],
      });
    }

    // Extract links, excluding image links.
    const linkRegex = /(?<!!)\[([^\]]+)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
    let linkMatch: RegExpExecArray | null;

    while ((linkMatch = linkRegex.exec(line)) !== null) {
      links.push({
        text: linkMatch[1],
        url: linkMatch[2],
      });
    }
  });

  const words = markdown.trim().match(/\S+/g) ?? [];

  return {
    wordCount: words.length,
    characterCount: markdown.length,
    lineCount: markdown.length === 0 ? 0 : lines.length,
    headingCount: headings.length,
    linkCount: links.length,
    imageCount: images.length,
    codeBlockCount,
    headings,
    links,
    images,
  };
}

workerScope.onmessage = (event: MessageEvent<MarkdownWorkerRequest>) => {
  const { id, markdown } = event.data;

  try {
    if (typeof markdown !== "string") {
      throw new Error("Invalid Markdown content.");
    }

    const result = analyzeMarkdown(markdown);

    workerScope.postMessage({
      id,
      success: true,
      result,
    });
  } catch (error) {
    workerScope.postMessage({
      id,
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to analyze Markdown content.",
    });
  }
};

export {};
