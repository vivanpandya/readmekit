
"use client";

import { useEffect, useRef } from "react";

export type ShortcutKey =
  | "Enter"
  | "Escape"
  | " "
  | "Tab"
  | "Backspace"
  | "Delete"
  | "ArrowUp"
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | string;

export interface KeyboardShortcutOptions {
  key: ShortcutKey;
  callback: (event: KeyboardEvent) => void;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  enabled?: boolean;
  preventDefault?: boolean;
  enableOnInput?: boolean;
}

export function useKeyboardShortcut({
  key,
  callback,
  ctrl = false,
  shift = false,
  alt = false,
  meta = false,
  enabled = true,
  preventDefault = true,
  enableOnInput = false,
}: KeyboardShortcutOptions): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;

      const isInputElement =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (isInputElement && !enableOnInput) return;

      const matchesKey =
        event.key.toLowerCase() === key.toLowerCase();

      const matchesModifiers =
        event.ctrlKey === ctrl &&
        event.shiftKey === shift &&
        event.altKey === alt &&
        event.metaKey === meta;

      if (!matchesKey || !matchesModifiers) return;

      if (preventDefault) {
        event.preventDefault();
      }

      callbackRef.current(event);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    key,
    ctrl,
    shift,
    alt,
    meta,
    enabled,
    preventDefault,
    enableOnInput,
  ]);
}

export default useKeyboardShortcut;
