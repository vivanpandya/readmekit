"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import MarkdownImage from "@/components/preview/markdown-image";

import { Eye, FileText, Code2 } from "lucide-react";

interface MarkdownPreviewProps {
  value: string;
  className?: string;
  emptyMessage?: string;
  showHeader?: boolean;
  showGitHubLabel?: boolean;
}

export default function MarkdownPreview({
  value,
  className = "",
  emptyMessage = "Your Markdown preview will appear here.",
  showHeader = true,
  showGitHubLabel = true,
}: MarkdownPreviewProps) {
  const hasContent = value.trim().length > 0;

  return (
    <section
      className={`flex min-w-0 flex-col overflow-hidden bg-canvas ${className}`}
      aria-label="Markdown preview"
    >
      {/* Preview Header */}
      {showHeader && (
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
          <div className="flex items-center gap-2">
            <Eye size={14} className="text-primary" />

            <span className="text-xs font-medium text-[#C9D1D9]">Live Preview</span>
          </div>

          {showGitHubLabel && (
            <div className="flex items-center gap-1.5">
              <Code2 size={13} className="text-muted-foreground" />

              <span className="font-mono text-[10px] text-muted-foreground">GitHub Style</span>
            </div>
          )}
        </div>
      )}

      {/* Preview Content */}
      <div className="min-h-105 min-w-0 flex-1 overflow-x-auto p-5 sm:p-7">
        {hasContent ? (
          <article
            className="
              markdown-preview
              min-w-0 max-w-none
              wrap-break-word
              text-sm leading-7 text-[#C9D1D9]

              [&_h1]:mb-4 [&_h1]:mt-6
              [&_h1]:border-b [&_h1]:border-border
              [&_h1]:pb-2 [&_h1]:text-2xl
              [&_h1]:font-semibold [&_h1]:tracking-tight

              [&_h2]:mb-3 [&_h2]:mt-7
              [&_h2]:border-b [&_h2]:border-border
              [&_h2]:pb-2 [&_h2]:text-xl
              [&_h2]:font-semibold

              [&_h3]:mb-2 [&_h3]:mt-5
              [&_h3]:text-lg [&_h3]:font-semibold

              [&_h4]:mb-2 [&_h4]:mt-4
              [&_h4]:font-semibold

              [&_p]:my-3

              [&_a]:text-primary-hover
              [&_a]:underline [&_a]:underline-offset-2
              [&_a:hover]:text-[#79C0FF]

              [&_strong]:font-semibold
              [&_strong]:text-foreground

              [&_em]:italic

              [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
              [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
              [&_li]:my-1 [&_li]:pl-1

              [&_blockquote]:my-4
              [&_blockquote]:border-l-4
              [&_blockquote]:border-border
              [&_blockquote]:pl-4
              [&_blockquote]:text-muted-foreground

              [&_hr]:my-6 [&_hr]:border-border

              [&_table]:my-5 [&_table]:w-full
              [&_table]:border-collapse [&_table]:text-left
              [&_th]:border [&_th]:border-border
              [&_th]:bg-surface [&_th]:p-2
              [&_th]:font-semibold [&_th]:text-foreground
              [&_td]:border [&_td]:border-border
              [&_td]:p-2

              [&_code]:rounded [&_code]:bg-surface
              [&_code]:px-1.5 [&_code]:py-0.5
              [&_code]:font-mono [&_code]:text-xs
              [&_code]:text-foreground

              [&_pre]:my-4 [&_pre]:overflow-x-auto
              [&_pre]:rounded-lg [&_pre]:border
              [&_pre]:border-border
              [&_pre]:bg-surface [&_pre]:p-4

              [&_pre_code]:bg-transparent
              [&_pre_code]:p-0
              [&_pre_code]:text-[#C9D1D9]

              [&_img]:my-4 [&_img]:max-w-full
              [&_img]:rounded-lg

              [&_del]:text-muted-foreground
              [&_del]:line-through

              [&_input[type=checkbox]]:mr-2
              [&_input[type=checkbox]]:accent-primary
            "
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeSanitize]}
              components={{
                a: ({ ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
                img: MarkdownImage,
                input: ({ ...props }) => <input {...props} disabled />,
              }}
            >
              {value}
            </ReactMarkdown>
          </article>
        ) : (
          <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface">
              <FileText size={21} className="text-[#6E7681]" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-[#C9D1D9]">Nothing to preview</p>

              <p className="max-w-xs text-xs leading-5 text-muted-foreground">{emptyMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Preview Footer */}
      <div className="flex h-9 shrink-0 items-center justify-between border-t border-border bg-surface px-4">
        <span className="text-[10px] text-muted-foreground">Markdown rendered preview</span>

        <span className="font-mono text-[10px] text-[#6E7681]">
          {value.length.toLocaleString()} characters
        </span>
      </div>
    </section>
  );
}
