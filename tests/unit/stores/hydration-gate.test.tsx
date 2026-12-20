
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";

import HydrationGate, {
  HydrationProvider,
  HydrationFallback,
  useHydration,
} from "@/store/hydration-gate";

// Helper component to test useHydration.
function HydrationStatus() {
  const isHydrated = useHydration();

  return (
    <div>
      {isHydrated ? "Hydrated" : "Not Hydrated"}
    </div>
  );
}

describe("HydrationProvider", () => {
  it("should render children after client hydration", () => {
    render(
      <HydrationProvider>
        <div>Application Content</div>
      </HydrationProvider>
    );

    expect(
      screen.getByText("Application Content")
    ).toBeTruthy();
  });

  it("should render fallback during server rendering", () => {
    const html = renderToString(
      <HydrationProvider fallback={<div>Loading...</div>}>
        <div>Application Content</div>
      </HydrationProvider>
    );

    expect(html).toContain("Loading...");
    expect(html).not.toContain("Application Content");
  });

  it("should render null as the default fallback during server rendering", () => {
    const html = renderToString(
      <HydrationProvider>
        <div>Application Content</div>
      </HydrationProvider>
    );

    expect(html).toBe("");
  });

  it("should support a custom fallback element", () => {
    const html = renderToString(
      <HydrationProvider
        fallback={<span>Please wait</span>}
      >
        <div>Application Content</div>
      </HydrationProvider>
    );

    expect(html).toContain("Please wait");
    expect(html).not.toContain("Application Content");
  });

  it("should provide hydrated status to its children", () => {
    render(
      <HydrationProvider>
        <HydrationStatus />
      </HydrationProvider>
    );

    expect(screen.getByText("Hydrated")).toBeTruthy();
  });

  it("should support multiple children", () => {
    render(
      <HydrationProvider>
        <div>First Child</div>
        <div>Second Child</div>
      </HydrationProvider>
    );

    expect(screen.getByText("First Child")).toBeTruthy();
    expect(screen.getByText("Second Child")).toBeTruthy();
  });
});

describe("useHydration", () => {
  it("should return false outside HydrationProvider", () => {
    render(<HydrationStatus />);

    expect(screen.getByText("Not Hydrated")).toBeTruthy();
  });

  it("should return true inside HydrationProvider after client hydration", () => {
    render(
      <HydrationProvider>
        <HydrationStatus />
      </HydrationProvider>
    );

    expect(screen.getByText("Hydrated")).toBeTruthy();
  });
});

describe("HydrationGate", () => {
  it("should render children when hydration is complete", () => {
    render(
      <HydrationProvider>
        <HydrationGate>
          <div>Protected Content</div>
        </HydrationGate>
      </HydrationProvider>
    );

    expect(screen.getByText("Protected Content")).toBeTruthy();
  });

  it("should render fallback when hydration is incomplete", () => {
    render(
      <HydrationGate fallback={<div>Loading Content</div>}>
        <div>Protected Content</div>
      </HydrationGate>
    );

    expect(screen.getByText("Loading Content")).toBeTruthy();
    expect(
      screen.queryByText("Protected Content")
    ).toBeNull();
  });

  it("should render null by default when hydration is incomplete", () => {
    const { container } = render(
      <HydrationGate>
        <div>Protected Content</div>
      </HydrationGate>
    );

    expect(container.innerHTML).toBe("");
  });

  it("should render custom fallback content", () => {
    render(
      <HydrationGate
        fallback={<span>Preparing Application</span>}
      >
        <div>Application Content</div>
      </HydrationGate>
    );

    expect(
      screen.getByText("Preparing Application")
    ).toBeTruthy();
  });

  it("should render multiple children after hydration", () => {
    render(
      <HydrationProvider>
        <HydrationGate>
          <div>First Content</div>
          <div>Second Content</div>
        </HydrationGate>
      </HydrationProvider>
    );

    expect(screen.getByText("First Content")).toBeTruthy();
    expect(screen.getByText("Second Content")).toBeTruthy();
  });
});

describe("HydrationFallback", () => {
  it("should render children when hydration is incomplete", () => {
    render(
      <HydrationFallback>
        <div>Loading Application</div>
      </HydrationFallback>
    );

    expect(screen.getByText("Loading Application")).toBeTruthy();
  });

  it("should return null after hydration completes", () => {
    const { container } = render(
      <HydrationProvider>
        <HydrationFallback>
          <div>Loading Application</div>
        </HydrationFallback>
      </HydrationProvider>
    );

    expect(container.innerHTML).toBe("");
  });

  it("should support multiple fallback children", () => {
    render(
      <HydrationFallback>
        <div>Loading Header</div>
        <div>Loading Content</div>
      </HydrationFallback>
    );

    expect(screen.getByText("Loading Header")).toBeTruthy();
    expect(screen.getByText("Loading Content")).toBeTruthy();
  });

  it("should render fallback during server rendering", () => {
    const html = renderToString(
      <HydrationFallback>
        <div>Server Fallback</div>
      </HydrationFallback>
    );

    expect(html).toContain("Server Fallback");
  });
});

describe("Default HydrationGate export", () => {
  it("should render children after hydration", () => {
    render(
      <HydrationProvider>
        <HydrationGate>
          <div>Default Export Content</div>
        </HydrationGate>
      </HydrationProvider>
    );

    expect(
      screen.getByText("Default Export Content")
    ).toBeTruthy();
  });

  it("should render fallback when used outside the provider", () => {
    render(
      <HydrationGate fallback={<div>Default Loading</div>}>
        <div>Default Content</div>
      </HydrationGate>
    );

    expect(screen.getByText("Default Loading")).toBeTruthy();
    expect(screen.queryByText("Default Content")).toBeNull();
  });
});
