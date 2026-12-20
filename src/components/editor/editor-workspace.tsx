"use client";

import { useCallback, useRef, useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MarkdownImage from "@/components/preview/markdown-image";

import { Code2, Eye, FileCode2, ShieldCheck } from "lucide-react";

import EditorToolbar, { type ToolbarAction } from "@/components/editor/editor-toolbar";

import EditorStatusBar, { type SaveStatus } from "@/components/editor/editor-statusbar";

interface EditorWorkspaceProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  saveStatus?: SaveStatus;
  showPrivacy?: boolean;
  className?: string;
}

type EditorTab = "edit" | "preview";

export default function EditorWorkspace({
  value,
  defaultValue = "",
  onChange,
  placeholder = "Start writing your README.md...",
  readOnly = false,
  saveStatus = "saved",
  showPrivacy = true,
  className = "",
}: EditorWorkspaceProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [activeTab, setActiveTab] = useState<EditorTab>("edit");
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorColumn, setCursorColumn] = useState(1);
  const [selectedCharacters, setSelectedCharacters] = useState(0);
  const [copied, setCopied] = useState(false);

  const markdown = value ?? internalValue;

  const updateMarkdown = useCallback(
    (nextValue: string) => {
      if (value === undefined) {
        setInternalValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [value, onChange]
  );

  // Track cursor position and selection.
  const updateCursor = useCallback(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    const position = textarea.selectionStart;
    const beforeCursor = markdown.slice(0, position);

    const lines = beforeCursor.split("\n");

    setCursorLine(lines.length);
    setCursorColumn(lines[lines.length - 1].length + 1);

    setSelectedCharacters(Math.abs(textarea.selectionEnd - textarea.selectionStart));
  }, [markdown]);

  // Insert Markdown syntax around the selected text.
  const insertMarkdown = useCallback(
    (before: string, after = "", fallback = "text") => {
      const textarea = textareaRef.current;

      if (!textarea || readOnly) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const selectedText = markdown.slice(start, end) || fallback;

      const nextValue =
        markdown.slice(0, start) + before + selectedText + after + markdown.slice(end);

      updateMarkdown(nextValue);

      requestAnimationFrame(() => {
        textarea.focus();

        const selectionStart = start + before.length;
        const selectionEnd = selectionStart + selectedText.length;

        textarea.setSelectionRange(selectionStart, selectionEnd);

        updateCursor();
      });
    },
    [markdown, readOnly, updateMarkdown, updateCursor]
  );

  // Handle toolbar formatting actions.
  const handleToolbarAction = useCallback(
    (action: ToolbarAction) => {
      switch (action) {
        case "bold":
          insertMarkdown("**", "**");
          break;

        case "italic":
          insertMarkdown("*", "*");
          break;

        case "heading1":
          insertMarkdown("# ", "", "Heading");
          break;

        case "heading2":
          insertMarkdown("## ", "", "Heading");
          break;

        case "heading3":
          insertMarkdown("### ", "", "Heading");
          break;

        case "link":
          insertMarkdown("[", "](https://example.com)", "Link text");
          break;

        case "image":
          insertMarkdown("![", "](./media/image.png)", "Image description");
          break;

        case "inlineCode":
          insertMarkdown("`", "`", "code");
          break;

        case "codeBlock":
          insertMarkdown("```bash\n", "\n```", "your-command");
          break;

        case "unorderedList":
          insertMarkdown("- ", "", "List item");
          break;

        case "orderedList":
          insertMarkdown("1. ", "", "List item");
          break;

        case "taskList":
          insertMarkdown("- [ ] ", "", "Task item");
          break;

        case "quote":
          insertMarkdown("> ", "", "Quote");
          break;

        case "horizontalRule":
          insertMarkdown("\n---\n", "", "");
          break;

        case "table":
          insertMarkdown("", "", "| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |");
          break;
      }
    },
    [insertMarkdown]
  );

  // Copy Markdown.
  const handleCopy = async () => {
    if (!markdown) return;

    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Unable to copy Markdown:", error);
    }
  };

  // Update editor content.
  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateMarkdown(event.target.value);
    setCopied(false);
  };

  // Update active editor tab.
  const handleTabChange = (tab: EditorTab) => {
    setActiveTab(tab);
  };

  return (
    <section
      className={`w-full overflow-hidden rounded-xl border border-border bg-surface ${className}`}
      aria-label="Markdown editor workspace"
    >
      {/* Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <FileCode2 size={17} className="text-primary" />

          <span className="text-sm font-semibold">README.md</span>

          <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
            Markdown
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-privacy" />

          <span className="font-mono text-[11px] text-privacy">Local workspace</span>
        </div>
      </div>

      {/* Toolbar */}
      <EditorToolbar
        onAction={handleToolbarAction}
        onCopy={handleCopy}
        copied={copied}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        disabled={readOnly}
      />

      {/* Editor and Preview */}
      <div className="grid min-w-0 lg:grid-cols-2">
        {/* Markdown Editor */}
        {activeTab === "edit" && (
          <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
            <div className="flex h-10 items-center justify-between border-b border-border bg-canvas px-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Code2 size={14} />
                Markdown Source
              </div>

              <span className="font-mono text-[10px] text-[#6E7681]">.md</span>
            </div>

            <textarea
              ref={textareaRef}
              value={markdown}
              onChange={handleChange}
              onClick={updateCursor}
              onKeyUp={updateCursor}
              onSelect={updateCursor}
              readOnly={readOnly}
              spellCheck={false}
              aria-label="Markdown source editor"
              placeholder={placeholder}
              className="min-h-105 w-full resize-y border-0 bg-canvas p-5 font-mono text-xs leading-7 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            />
          </div>
        )}

        {/* Markdown Preview */}
        {activeTab === "preview" && (
          <div className="min-w-0 lg:col-span-2">
            <div className="flex h-10 items-center justify-between border-b border-border bg-canvas px-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Eye size={14} />
                GitHub Preview
              </div>

              <span className="font-mono text-[10px] text-privacy">Live rendering</span>
            </div>

            <div className="min-h-105 overflow-x-auto bg-canvas p-5 sm:p-7">
              {markdown.trim() ? (
                <article
                  className="
                    text-sm leading-7 text-[#C9D1D9]
                    [&_h1]:mb-4 [&_h1]:mt-6 [&_h1]:border-b [&_h1]:border-border [&_h1]:pb-2 [&_h1]:text-2xl [&_h1]:font-semibold
                    [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:border-b [&_h2]:border-border [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-semibold
                    [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold
                    [&_p]:my-3
                    [&_a]:text-primary-hover [&_a]:underline
                    [&_strong]:text-foreground
                    [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6
                    [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6
                    [&_li]:my-1
                    [&_hr]:my-6 [&_hr]:border-border
                    [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse
                    [&_th]:border [&_th]:border-border [&_th]:bg-surface [&_th]:p-2 [&_th]:text-left
                    [&_td]:border [&_td]:border-border [&_td]:p-2
                    [&_code]:rounded [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs
                    [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-4
                    [&_pre_code]:bg-transparent [&_pre_code]:p-0
                    [&_img]:max-w-full
                  "
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: MarkdownImage }}>
                    {markdown}
                  </ReactMarkdown>
                </article>
              ) : (
                <div className="flex min-h-80 items-center justify-center text-center text-sm text-muted-foreground">
                  Nothing to preview yet. Start writing Markdown.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Editor Status Bar */}
      <EditorStatusBar
        value={markdown}
        saveStatus={saveStatus}
        cursorLine={cursorLine}
        cursorColumn={cursorColumn}
        selectedCharacters={selectedCharacters}
        showPrivacy={showPrivacy}
      />
    </section>
  );
}
