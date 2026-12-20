
"use client";

import { useEffect, useRef } from "react";

type ClickOutsideEvent = MouseEvent | TouchEvent;

export interface UseClickOutsideOptions {
  enabled?: boolean;
  eventType?: "mousedown" | "mouseup" | "click";
  excludeRefs?: React.RefObject<HTMLElement | null>[];
}

export function useClickOutside<T extends HTMLElement = HTMLDivElement>(
  callback: (event: ClickOutsideEvent) => void,
  options: UseClickOutsideOptions = {}
) {
  const {
    enabled = true,
    eventType = "mousedown",
    excludeRefs = [],
  } = options;

  const elementRef = useRef<T>(null);
  const callbackRef = useRef(callback);

  // Keep the latest callback without re-registering the listener.
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const handleOutsideClick = (event: Event) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      const element = elementRef.current;

      if (!element || element.contains(target)) return;

      const isExcluded = excludeRefs.some((ref) =>
        ref.current?.contains(target)
      );

      if (isExcluded) return;

      callbackRef.current(event as ClickOutsideEvent);
    };

    document.addEventListener(eventType, handleOutsideClick);

    return () => {
      document.removeEventListener(eventType, handleOutsideClick);
    };
  }, [enabled, eventType, excludeRefs]);

  return elementRef;
}

export default useClickOutside;
