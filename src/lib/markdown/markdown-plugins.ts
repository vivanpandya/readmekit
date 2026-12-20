
export type MarkdownPluginContext = {
  content: string;
  metadata?: Record<string, unknown>;
};

export type MarkdownPlugin = {
  name: string;
  transform: (
    context: MarkdownPluginContext
  ) => MarkdownPluginContext | Promise<MarkdownPluginContext>;
};

export interface MarkdownPluginResult {
  content: string;
  appliedPlugins: string[];
  errors: Array<{
    plugin: string;
    message: string;
  }>;
}

export interface MarkdownPluginOptions {
  continueOnError?: boolean;
}

export interface TextReplacement {
  search: string | RegExp;
  replace: string;
}

export interface HeadingInfo {
  text: string;
  level: number;
  slug: string;
}

/**
 * Create a basic Markdown plugin.
 */
export function createMarkdownPlugin(
  name: string,
  transform: MarkdownPlugin["transform"]
): MarkdownPlugin {
  if (!name.trim()) {
    throw new Error("Plugin name cannot be empty.");
  }

  return {
    name,
    transform,
  };
}

/**
 * Register multiple Markdown plugins.
 */
export class MarkdownPluginRegistry {
  private plugins = new Map<string, MarkdownPlugin>();

  register(plugin: MarkdownPlugin): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(
        `Plugin "${plugin.name}" is already registered.`
      );
    }

    this.plugins.set(plugin.name, plugin);
  }

  unregister(name: string): boolean {
    return this.plugins.delete(name);
  }

  get(name: string): MarkdownPlugin | undefined {
    return this.plugins.get(name);
  }

  getAll(): MarkdownPlugin[] {
    return Array.from(this.plugins.values());
  }

  has(name: string): boolean {
    return this.plugins.has(name);
  }

  clear(): void {
    this.plugins.clear();
  }

  get size(): number {
    return this.plugins.size;
  }
}

/**
 * Run registered plugins sequentially.
 */
export async function applyMarkdownPlugins(
  content: string,
  plugins: MarkdownPlugin[],
  options: MarkdownPluginOptions = {}
): Promise<MarkdownPluginResult> {
  const {
    continueOnError = true,
  } = options;

  let context: MarkdownPluginContext = { content };

  const appliedPlugins: string[] = [];
  const errors: MarkdownPluginResult["errors"] = [];

  for (const plugin of plugins) {
    try {
      const result = await plugin.transform(context);

      if (
        !result ||
        typeof result.content !== "string"
      ) {
        throw new Error("Plugin returned an invalid result.");
      }

      context = result;
      appliedPlugins.push(plugin.name);
    } catch (error) {
      errors.push({
        plugin: plugin.name,
        message:
          error instanceof Error
            ? error.message
            : "Plugin execution failed.",
      });

      if (!continueOnError) {
        break;
      }
    }
  }

  return {
    content: context.content,
    appliedPlugins,
    errors,
  };
}

/**
 * Protect fenced code blocks while transforming Markdown.
 */
function transformOutsideCodeBlocks(
  content: string,
  transform: (text: string) => string
): string {
  const lines = content.split("\n");
  const output: string[] = [];

  let codeLines: string[] = [];
  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  for (const line of lines) {
    const match = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (match) {
      const fence = match[1];

      if (!inCodeBlock) {
        output.push(transform(codeLines.join("\n")));
        codeLines = [];

        inCodeBlock = true;
        fenceCharacter = fence[0];
        fenceLength = fence.length;

        output.push(line);
        continue;
      }

      if (
        fence[0] === fenceCharacter &&
        fence.length >= fenceLength
      ) {
        output.push(line);
        inCodeBlock = false;
        fenceCharacter = "";
        fenceLength = 0;
        continue;
      }
    }

    if (inCodeBlock) {
      output.push(line);
    } else {
      codeLines.push(line);
    }
  }

  if (inCodeBlock) {
    output.push(...codeLines);
  } else {
    output.push(transform(codeLines.join("\n")));
  }

  return output.join("\n");
}

/**
 * Replace text in Markdown without changing fenced code blocks.
 */
export function replaceMarkdownText(
  content: string,
  replacements: TextReplacement[]
): string {
  return transformOutsideCodeBlocks(content, (text) => {
    let result = text;

    for (const replacement of replacements) {
      if (typeof replacement.search === "string") {
        result = result.split(replacement.search).join(
          replacement.replace
        );
      } else {
        result = result.replace(
          replacement.search,
          replacement.replace
        );
      }
    }

    return result;
  });
}

/**
 * Generate a URL-friendly heading slug.
 */
export function generateHeadingSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Extract headings from Markdown content.
 */
export function extractMarkdownHeadings(
  content: string
): HeadingInfo[] {
  const lines = content.split("\n");
  const headings: HeadingInfo[] = [];

  let inCodeBlock = false;
  let fenceCharacter = "";
  let fenceLength = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (fenceMatch) {
      const fence = fenceMatch[1];

      if (!inCodeBlock) {
        inCodeBlock = true;
        fenceCharacter = fence[0];
        fenceLength = fence.length;
      } else if (
        fence[0] === fenceCharacter &&
        fence.length >= fenceLength
      ) {
        inCodeBlock = false;
      }

      continue;
    }

    if (inCodeBlock) continue;

    const match = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);

    if (match) {
      const text = match[2].trim();

      headings.push({
        text,
        level: match[1].length,
        slug: generateHeadingSlug(text),
      });
    }
  }

  return headings;
}

/**
 * Generate unique heading slugs for duplicate headings.
 */
export function generateUniqueHeadingSlugs(
  headings: HeadingInfo[]
): HeadingInfo[] {
  const slugCounts = new Map<string, number>();

  return headings.map((heading) => {
    const baseSlug = heading.slug;
    const count = slugCounts.get(baseSlug) ?? 0;

    slugCounts.set(baseSlug, count + 1);

    return {
      ...heading,
      slug: count === 0 ? baseSlug : `${baseSlug}-${count}`,
    };
  });
}

/**
 * Add automatic heading IDs to Markdown.
 */
export function addHeadingIds(content: string): string {
  const headings = generateUniqueHeadingSlugs(
    extractMarkdownHeadings(content)
  );

  let headingIndex = 0;

  return transformOutsideCodeBlocks(content, (text) =>
    text.replace(
      /^(\s{0,3}#{1,6}\s+)(.+?)\s*#*\s*$/gm,
      (original, prefix: string) => {
        const heading = headings[headingIndex++];

        if (!heading) return original;

        return `${prefix}${heading.text} {#${heading.slug}}`;
      }
    )
  );
}

/**
 * Replace common emoji shortcodes.
 */
export function replaceMarkdownShortcodes(
  content: string
): string {
  const emojiMap: Record<string, string> = {
    ":smile:": "😄",
    ":heart:": "❤️",
    ":rocket:": "🚀",
    ":fire:": "🔥",
    ":star:": "⭐",
    ":check:": "✅",
    ":warning:": "⚠️",
    ":bug:": "🐛",
    ":sparkles:": "✨",
    ":tada:": "🎉",
    ":thumbsup:": "👍",
    ":computer:": "💻",
    ":books:": "📚",
    ":lock:": "🔒",
    ":wrench:": "🔧",
  };

  return transformOutsideCodeBlocks(content, (text) =>
    text.replace(
      /:[a-z0-9_+-]+:/gi,
      (match) => emojiMap[match] ?? match
    )
  );
}

/**
 * Create a plugin that replaces Markdown text.
 */
export function createReplacementPlugin(
  replacements: TextReplacement[]
): MarkdownPlugin {
  return createMarkdownPlugin(
    "text-replacement",
    (context) => ({
      ...context,
      content: replaceMarkdownText(
        context.content,
        replacements
      ),
    })
  );
}

/**
 * Create a plugin that replaces emoji shortcodes.
 */
export function createEmojiPlugin(): MarkdownPlugin {
  return createMarkdownPlugin(
    "emoji-shortcodes",
    (context) => ({
      ...context,
      content: replaceMarkdownShortcodes(context.content),
    })
  );
}

/**
 * Create a plugin that adds heading IDs.
 */
export function createHeadingIdPlugin(): MarkdownPlugin {
  return createMarkdownPlugin(
    "heading-ids",
    (context) => ({
      ...context,
      content: addHeadingIds(context.content),
    })
  );
}

export default applyMarkdownPlugins;
