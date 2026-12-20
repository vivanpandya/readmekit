
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  FileCode2,
  ShieldCheck,
  Type,
} from "lucide-react";

export type SaveStatus = "saved" | "saving" | "unsaved";

interface EditorStatusBarProps {
  value: string;
  saveStatus?: SaveStatus;
  cursorLine?: number;
  cursorColumn?: number;
  selectedCharacters?: number;
  showPrivacy?: boolean;
  className?: string;
}

export default function EditorStatusBar({
  value,
  saveStatus = "saved",
  cursorLine,
  cursorColumn,
  selectedCharacters = 0,
  showPrivacy = true,
  className = "",
}: EditorStatusBarProps) {
  const characters = value.length;

  const words = value.trim()
    ? value.trim().split(/\s+/).length
    : 0;

  const lines = value.length > 0
    ? value.split("\n").length
    : 1;

  const statusConfig = {
    saved: {
      label: "Saved locally",
      icon: CheckCircle2,
      color: "text-privacy",
    },
    saving: {
      label: "Saving...",
      icon: Clock3,
      color: "text-[#D29922]",
    },
    unsaved: {
      label: "Unsaved changes",
      icon: AlertCircle,
      color: "text-[#F0883E]",
    },
  };

  const currentStatus = statusConfig[saveStatus];
  const StatusIcon = currentStatus.icon;

  return (
    <footer
      className={`flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-3 py-2.5 sm:px-4 ${className}`}
      aria-label="Editor status bar"
    >
      {/* Left: Document Information */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <FileCode2 size={13} />
          <span className="font-mono text-[11px]">
            Markdown
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Type size={13} />
          <span className="font-mono text-[11px]">
            {words.toLocaleString()} words
          </span>
        </div>

        <span className="font-mono text-[11px] text-muted-foreground">
          {characters.toLocaleString()} characters
        </span>

        <span className="font-mono text-[11px] text-muted-foreground">
          {lines.toLocaleString()} lines
        </span>

        {selectedCharacters > 0 && (
          <span className="font-mono text-[11px] text-primary-hover">
            {selectedCharacters.toLocaleString()} selected
          </span>
        )}
      </div>

      {/* Right: Cursor and Save Status */}
      <div className="flex flex-wrap items-center gap-3">

        {cursorLine !== undefined && cursorColumn !== undefined && (
          <span className="font-mono text-[11px] text-muted-foreground">
            Ln {cursorLine}, Col {cursorColumn}
          </span>
        )}

        <div
          className={`flex items-center gap-1.5 ${currentStatus.color}`}
          role="status"
          aria-live="polite"
        >
          <StatusIcon
            size={13}
            className={saveStatus === "saving" ? "animate-pulse" : ""}
          />

          <span className="font-mono text-[11px]">
            {currentStatus.label}
          </span>
        </div>

        {showPrivacy && (
          <div className="hidden items-center gap-1.5 border-l border-border pl-3 text-privacy sm:flex">
            <ShieldCheck size={13} />
            <span className="font-mono text-[11px]">
              Local
            </span>
          </div>
        )}

      </div>
    </footer>
  );
}
