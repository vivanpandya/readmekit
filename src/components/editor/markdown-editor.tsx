
"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
} from "react";

import {
  Code2,
  FileText,
} from "lucide-react";

export interface MarkdownCursorPosition {
  line: number;
  column: number;
  selectedCharacters: number;
}

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  showLineNumbers?: boolean;
  onCursorChange?: (position: MarkdownCursorPosition) => void;
  className?: string;
}

const MarkdownEditor = forwardRef<
  HTMLTextAreaElement,
  MarkdownEditorProps
>(function MarkdownEditor(
  {
    value,
    onChange,
    placeholder = "Start writing your README.md...",
    readOnly = false,
    showLineNumbers = true,
    onCursorChange,
    className = "",
  },
  forwardedRef,
) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Connect the internal textarea ref to the forwarded ref.
  const setTextareaRef = useCallback(
    (element: HTMLTextAreaElement | null) => {
      internalRef.current = element;

      if (typeof forwardedRef === "function") {
        forwardedRef(element);
      } else if (forwardedRef) {
        forwardedRef.current = element;
      }
    },
    [forwardedRef],
  );

  // Calculate cursor and selection position.
  const updateCursorPosition = useCallback(() => {
    const textarea = internalRef.current;

    if (!textarea || !onCursorChange) return;

    const cursorPosition = textarea.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPosition);
    const lines = textBeforeCursor.split("\n");

    onCursorChange({
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
      selectedCharacters: Math.abs(
        textarea.selectionEnd - textarea.selectionStart,
      ),
    });
  }, [value, onCursorChange]);

  // Keep line numbers synchronized with textarea scrolling.
  const handleScroll = () => {
    if (lineNumbersRef.current && internalRef.current) {
      lineNumbersRef.current.scrollTop =
        internalRef.current.scrollTop;
    }
  };

  // Insert text at the current cursor position.
  const insertText = useCallback(
    (before: string, after = "", fallback = "") => {
      const textarea = internalRef.current;

      if (!textarea || readOnly) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const selectedText = value.slice(start, end) || fallback;

      const nextValue =
        value.slice(0, start) +
        before +
        selectedText +
        after +
        value.slice(end);

      onChange(nextValue);

      requestAnimationFrame(() => {
        textarea.focus();

        const selectionStart = start + before.length;
        const selectionEnd = selectionStart + selectedText.length;

        textarea.setSelectionRange(
          selectionStart,
          selectionEnd,
        );
      });
    },
    [value, onChange, readOnly],
  );

  // Keyboard shortcuts.
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (readOnly) return;

    const isModifierPressed = event.ctrlKey || event.metaKey;

    if (!isModifierPressed) return;

    const key = event.key.toLowerCase();

    if (key === "b") {
      event.preventDefault();
      insertText("**", "**", "bold text");
    }

    if (key === "i") {
      event.preventDefault();
      insertText("*", "*", "italic text");
    }

    if (key === "k") {
      event.preventDefault();
      insertText("[", "](https://example.com)", "link text");
    }
  };

  // Update cursor information when the text changes.
  useEffect(() => {
    updateCursorPosition();
  }, [value, updateCursorPosition]);

  const lineCount = Math.max(1, value.split("\n").length);

  return (
    <div
      className={`flex min-w-0 flex-col overflow-hidden bg-canvas ${className}`}
    >
      {/* Editor Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-surface px-4">

        <div className="flex items-center gap-2">
          <FileText
            size={14}
            className="text-primary"
          />

          <span className="text-xs font-medium text-[#C9D1D9]">
            Markdown Source
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Code2
            size={13}
            className="text-muted-foreground"
          />

          <span className="font-mono text-[10px] text-muted-foreground">
            {lineCount} lines
          </span>
        </div>
      </div>

      {/* Editor Body */}
      <div className="relative flex min-h-105 min-w-0">

        {/* Line Numbers */}
        {showLineNumbers && (
          <div
            ref={lineNumbersRef}
            aria-hidden="true"
            className="w-12 shrink-0 overflow-hidden border-r border-border bg-canvas py-5 text-right font-mono text-xs leading-7 text-[#6E7681] select-none"
          >
            {Array.from(
              { length: lineCount },
              (_, index) => (
                <div
                  key={index + 1}
                  className="h-7 px-3"
                >
                  {index + 1}
                </div>
              ),
            )}
          </div>
        )}

        {/* Markdown Textarea */}
        <textarea
          ref={setTextareaRef}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          onClick={updateCursorPosition}
          onKeyUp={updateCursorPosition}
          onSelect={updateCursorPosition}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="Markdown editor"
          placeholder={placeholder}
          className="min-h-105 min-w-0 flex-1 resize-y overflow-auto border-0 bg-transparent p-5 font-mono text-xs leading-7 text-[#C9D1D9] outline-none placeholder:text-[#6E7681] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:cursor-not-allowed"
        />
      </div>

      {/* Keyboard Shortcut Hints */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-surface px-4 py-2">

        <span className="text-[10px] text-muted-foreground">
          Shortcuts:
        </span>

        <span className="font-mono text-[10px] text-muted-foreground">
          Ctrl+B <span className="text-[#C9D1D9]">Bold</span>
        </span>

        <span className="font-mono text-[10px] text-muted-foreground">
          Ctrl+I <span className="text-[#C9D1D9]">Italic</span>
        </span>

        <span className="font-mono text-[10px] text-muted-foreground">
          Ctrl+K <span className="text-[#C9D1D9]">Link</span>
        </span>
      </div>
    </div>
  );
});

MarkdownEditor.displayName = "MarkdownEditor";

export default MarkdownEditor;
