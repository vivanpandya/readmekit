
"use client";

import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  Link2,
  Image,
  Code,
  Code2,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Minus,
  Table,
  Eye,
  FileCode2,
  Copy,
  Check,
  Undo2,
  Redo2,
  type LucideIcon,
} from "lucide-react";

export type ToolbarAction =
  | "bold"
  | "italic"
  | "heading1"
  | "heading2"
  | "heading3"
  | "link"
  | "image"
  | "inlineCode"
  | "codeBlock"
  | "unorderedList"
  | "orderedList"
  | "taskList"
  | "quote"
  | "horizontalRule"
  | "table";

interface ToolbarButton {
  label: string;
  icon: LucideIcon;
  action: ToolbarAction;
  shortcut?: string;
}

interface EditorToolbarProps {
  onAction: (action: ToolbarAction) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onCopy?: () => void;
  activeTab?: "edit" | "preview";
  onTabChange?: (tab: "edit" | "preview") => void;
  copied?: boolean;
  disabled?: boolean;
  className?: string;
}

const toolbarGroups: ToolbarButton[][] = [
  [
    { label: "Bold", icon: Bold, action: "bold", shortcut: "Ctrl+B" },
    { label: "Italic", icon: Italic, action: "italic", shortcut: "Ctrl+I" },
  ],
  [
    { label: "Heading 1", icon: Heading1, action: "heading1" },
    { label: "Heading 2", icon: Heading2, action: "heading2" },
    { label: "Heading 3", icon: Heading3, action: "heading3" },
  ],
  [
    { label: "Link", icon: Link2, action: "link" },
    { label: "Image", icon: Image, action: "image" },
  ],
  [
    { label: "Inline Code", icon: Code, action: "inlineCode" },
    { label: "Code Block", icon: Code2, action: "codeBlock" },
  ],
  [
    { label: "Bullet List", icon: List, action: "unorderedList" },
    { label: "Numbered List", icon: ListOrdered, action: "orderedList" },
    { label: "Task List", icon: ListChecks, action: "taskList" },
  ],
  [
    { label: "Blockquote", icon: Quote, action: "quote" },
    { label: "Horizontal Rule", icon: Minus, action: "horizontalRule" },
    { label: "Table", icon: Table, action: "table" },
  ],
];

function ToolbarIconButton({
  item,
  onClick,
  disabled,
}: {
  item: ToolbarButton;
  onClick: () => void;
  disabled?: boolean;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={
        item.shortcut
          ? `${item.label} (${item.shortcut})`
          : item.label
      }
      aria-label={item.label}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-border hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon size={16} strokeWidth={1.8} />
    </button>
  );
}

export default function EditorToolbar({
  onAction,
  onUndo,
  onRedo,
  onCopy,
  activeTab = "edit",
  onTabChange,
  copied = false,
  disabled = false,
  className = "",
}: EditorToolbarProps) {
  return (
    <div
      className={`w-full overflow-hidden rounded-t-xl border border-border bg-surface ${className}`}
    >
      {/* Main Toolbar */}
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 px-3 py-2">

        {/* Formatting Actions */}
        <div className="flex flex-wrap items-center gap-1">
          {toolbarGroups.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="flex items-center gap-0.5"
            >
              {group.map((item) => (
                <ToolbarIconButton
                  key={item.action}
                  item={item}
                  disabled={disabled}
                  onClick={() => onAction(item.action)}
                />
              ))}

              {groupIndex !== toolbarGroups.length - 1 && (
                <div className="mx-1 h-5 w-px bg-border" />
              )}
            </div>
          ))}
        </div>

        {/* Editor Controls */}
        <div className="flex items-center gap-1">

          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={disabled}
              title="Undo"
              aria-label="Undo"
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-border hover:text-white disabled:opacity-40"
            >
              <Undo2 size={16} />
            </button>
          )}

          {onRedo && (
            <button
              type="button"
              onClick={onRedo}
              disabled={disabled}
              title="Redo"
              aria-label="Redo"
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-border hover:text-white disabled:opacity-40"
            >
              <Redo2 size={16} />
            </button>
          )}

          {onCopy && (
            <button
              type="button"
              onClick={onCopy}
              disabled={disabled}
              title="Copy Markdown"
              aria-label="Copy Markdown"
              className="flex h-8 items-center gap-2 rounded-md border border-border px-2.5 text-xs text-[#C9D1D9] transition hover:border-primary hover:bg-primary/10 disabled:opacity-40"
            >
              {copied ? (
                <Check size={14} className="text-privacy" />
              ) : (
                <Copy size={14} />
              )}

              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          )}

        </div>
      </div>

      {/* Editor / Preview Tabs */}
      <div className="flex items-center justify-between border-t border-border px-3">

        <div className="flex items-center gap-1">

          <button
            type="button"
            onClick={() => {
              onTabChange?.("edit");
            }}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition ${
              activeTab === "edit"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-white"
            }`}
          >
            <FileCode2 size={14} />
            Write
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange?.("preview");
            }}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition ${
              activeTab === "preview"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-white"
            }`}
          >
            <Eye size={14} />
            Preview
          </button>

        </div>

        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-privacy" />
          Markdown
        </div>

      </div>
    </div>
  );
}
