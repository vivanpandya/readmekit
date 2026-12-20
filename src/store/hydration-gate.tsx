"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

export interface HydrationGateProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface HydrationContextValue {
  isHydrated: boolean;
}

const HydrationContext = createContext<HydrationContextValue>({
  isHydrated: false,
});

const subscribe = () => () => {};

const getClientSnapshot = () => true;

const getServerSnapshot = () => false;

/**
 * Check whether the application has completed hydration.
 */
function useHydrationStatus(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

/**
 * Provide hydration status to the application.
 */
export function HydrationProvider({ children, fallback = null }: HydrationGateProps) {
  const isHydrated = useHydrationStatus();

  return (
    <HydrationContext.Provider value={{ isHydrated }}>
      {isHydrated ? children : fallback}
    </HydrationContext.Provider>
  );
}

/**
 * Read hydration status from the context.
 */
export function useHydration(): boolean {
  return useContext(HydrationContext).isHydrated;
}

/**
 * Render children only after hydration completes.
 */
export function HydrationGate({ children, fallback = null }: HydrationGateProps) {
  const isHydrated = useHydration();

  if (!isHydrated) {
    return fallback;
  }

  return children;
}

/**
 * Render children only while hydration is incomplete.
 */
export function HydrationFallback({ children }: { children: ReactNode }) {
  const isHydrated = useHydration();

  if (isHydrated) return null;

  return children;
}

export default HydrationGate;
