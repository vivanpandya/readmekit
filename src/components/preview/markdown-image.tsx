"use client";

import type { ComponentProps } from "react";

type MarkdownImageProps = ComponentProps<"img">;

function isLocalImageSource(source: string): boolean {
  return (
    source.startsWith("./") ||
    source.startsWith("../") ||
    (source.startsWith("/") && !source.startsWith("//")) ||
    source.startsWith("blob:")
  );
}

/**
 * Renders only images that remain inside the current browser context.
 * Remote Markdown images are intentionally not requested from previews so a
 * README cannot trigger an outbound request while its content is inspected.
 */
export default function MarkdownImage({ alt = "", src, ...props }: MarkdownImageProps) {
  if (typeof src !== "string" || !isLocalImageSource(src)) {
    return (
      <span
        className="inline-flex max-w-full items-center rounded border border-border bg-surface px-2 py-1 font-mono text-xs text-muted-foreground"
        role="img"
        aria-label={alt || "Remote image blocked in local preview"}
      >
        {alt || "Remote image blocked in local preview"}
      </span>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} src={src} alt={alt} loading="lazy" />;
}
