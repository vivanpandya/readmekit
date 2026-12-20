
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Dispatch, SetStateAction } from "react";

export interface UseLocalDraftOptions<T> {
  key: string;
  initialValue: T;
  debounceMs?: number;
}

export interface UseLocalDraftReturn<T> {
  draft: T;
  setDraft: Dispatch<SetStateAction<T>>;
  clearDraft: () => void;
  saveNow: () => void;
  isLoaded: boolean;
  error: string | null;
}

export function useLocalDraft<T>({
  key,
  initialValue,
  debounceMs = 500,
}: UseLocalDraftOptions<T>): UseLocalDraftReturn<T> {
  const [draft, setDraft] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadedKey = useRef<string | null>(null);
  const skipNextSave = useRef(false);

  // Load draft from localStorage.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const savedDraft = localStorage.getItem(key);

        if (savedDraft !== null) {
          setDraft(JSON.parse(savedDraft) as T);
        } else {
          setDraft(initialValue);
        }

        setError(null);
      } catch {
        setDraft(initialValue);
        setError("Unable to load the saved draft.");
      }

      loadedKey.current = key;
      setIsLoaded(true);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      loadedKey.current = null;
    };
  }, [key, initialValue]);

  // Automatically save draft after inactivity.
  useEffect(() => {
    if (!isLoaded || loadedKey.current !== key) return;

    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    const timeoutId = window.setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        setError(null);
      } catch {
        setError("Unable to save the draft.");
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [draft, key, debounceMs, isLoaded]);

  // Save immediately.
  const saveNow = useCallback(() => {
    if (loadedKey.current !== key) return;

    try {
      localStorage.setItem(key, JSON.stringify(draft));
      setError(null);
    } catch {
      setError("Unable to save the draft.");
    }
  }, [draft, key]);

  // Clear saved draft.
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(key);
      skipNextSave.current = true;
      setDraft(initialValue);
      setError(null);
    } catch {
      setError("Unable to clear the saved draft.");
    }
  }, [key, initialValue]);

  return {
    draft,
    setDraft,
    clearDraft,
    saveNow,
    isLoaded,
    error,
  };
}

export default useLocalDraft;
