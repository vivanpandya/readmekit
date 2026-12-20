
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "@/hooks/use-debounce";

describe("useDebounce", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should return the initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("Hello"));

    expect(result.current).toBe("Hello");
  });

  it("should use 300ms as the default delay", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      {
        initialProps: { value: "Initial" },
      }
    );

    rerender({ value: "Updated" });

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(result.current).toBe("Initial");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("Updated");
  });

  it("should update the value after the specified delay", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      {
        initialProps: { value: "First" },
      }
    );

    rerender({ value: "Second" });

    act(() => {
      vi.advanceTimersByTime(499);
    });

    expect(result.current).toBe("First");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("Second");
  });

  it("should debounce rapid value changes", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      {
        initialProps: { value: "A" },
      }
    );

    rerender({ value: "B" });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    rerender({ value: "C" });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    rerender({ value: "D" });

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(result.current).toBe("A");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("D");
  });

  it("should cancel the previous timer when the value changes", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 200),
      {
        initialProps: { value: "First" },
      }
    );

    rerender({ value: "Second" });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    rerender({ value: "Third" });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe("First");

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe("Third");
  });

  it("should reset the timer when the delay changes", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      {
        initialProps: {
          value: "Initial",
          delay: 300,
        },
      }
    );

    rerender({
      value: "Updated",
      delay: 500,
    });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current).toBe("Initial");

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(result.current).toBe("Updated");
  });

  it("should update immediately when delay is zero", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 0),
      {
        initialProps: { value: "Initial" },
      }
    );

    rerender({ value: "Updated" });

    expect(result.current).toBe("Initial");

    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(result.current).toBe("Updated");
  });

  it("should treat a negative delay as zero", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, -100),
      {
        initialProps: { value: "Initial" },
      }
    );

    rerender({ value: "Updated" });

    expect(result.current).toBe("Initial");

    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(result.current).toBe("Updated");
  });

  it("should work with numeric values", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 100),
      {
        initialProps: { value: 10 },
      }
    );

    rerender({ value: 20 });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe(20);
  });

  it("should work with object values", () => {
    vi.useFakeTimers();

    const initialValue = { name: "Vivan" };
    const updatedValue = { name: "ReadmeKit" };

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 100),
      {
        initialProps: { value: initialValue },
      }
    );

    rerender({ value: updatedValue });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe(updatedValue);
  });

  it("should debounce boolean values", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 100),
      {
        initialProps: { value: false },
      }
    );

    rerender({ value: true });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe(true);
  });

  it("should cancel the pending timer on unmount", () => {
    vi.useFakeTimers();

    const { rerender, unmount } = renderHook(
      ({ value }) => useDebounce(value, 300),
      {
        initialProps: { value: "Initial" },
      }
    );

    rerender({ value: "Updated" });

    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(vi.getTimerCount()).toBe(0);
  });

  it("should not update before the debounce delay expires", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 1000),
      {
        initialProps: { value: "Old" },
      }
    );

    rerender({ value: "New" });

    act(() => {
      vi.advanceTimersByTime(999);
    });

    expect(result.current).toBe("Old");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("New");
  });
});
