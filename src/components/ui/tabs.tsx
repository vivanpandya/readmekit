
"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";

export type TabsVariant = "default" | "pills" | "underline";

interface TabsContextType {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  variant: TabsVariant;
}

const TabsContext = createContext<TabsContextType | null>(null);

function useTabs() {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error("Tabs components must be used inside Tabs.");
  }

  return context;
}

interface TabsProps {
  children: ReactNode;
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  className?: string;
}

export function Tabs({
  children,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant = "default",
  className = "",
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const baseId = useId();

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  const setValue = (nextValue: string) => {
    if (!isControlled) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  };

  return (
    <TabsContext.Provider
      value={{ value, setValue, baseId, variant }}
    >
      <div className={`w-full ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function TabsList({
  children,
  className = "",
  ...props
}: TabsListProps) {
  const { variant } = useTabs();

  const variantStyles = {
    default: "border-b border-border",
    pills: "rounded-lg bg-surface p-1",
    underline: "border-b border-border",
  };

  return (
    <div
      role="tablist"
      className={`
        flex w-full items-center gap-1
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  children: ReactNode;
}

export function TabsTrigger({
  value,
  children,
  disabled = false,
  className = "",
  ...props
}: TabsTriggerProps) {
  const { value: activeValue, setValue, baseId, variant } = useTabs();

  const isActive = activeValue === value;
  const encodedValue = encodeURIComponent(value);
  const triggerId = `${baseId}-trigger-${encodedValue}`;
  const contentId = `${baseId}-content-${encodedValue}`;

  const variantStyles = {
    default: isActive
      ? "border-b-2 border-primary text-foreground"
      : "border-b-2 border-transparent text-muted-foreground hover:text-foreground",
    pills: isActive
      ? "bg-border text-foreground shadow-sm"
      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
    underline: isActive
      ? "border-b-2 border-primary text-primary"
      : "border-b-2 border-transparent text-muted-foreground hover:text-foreground",
  };

  return (
    <button
      type="button"
      role="tab"
      id={triggerId}
      aria-selected={isActive}
      aria-controls={contentId}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={() => setValue(value)}
      className={`
        inline-flex shrink-0 items-center justify-center
        gap-2 px-4 py-2.5 text-sm font-medium
        transition-colors duration-200
        disabled:pointer-events-none disabled:opacity-40
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-primary focus-visible:ring-inset
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  children: ReactNode;
}

export function TabsContent({
  value,
  children,
  className = "",
  ...props
}: TabsContentProps) {
  const { value: activeValue, baseId } = useTabs();

  if (activeValue !== value) {
    return null;
  }

  const encodedValue = encodeURIComponent(value);
  const triggerId = `${baseId}-trigger-${encodedValue}`;
  const contentId = `${baseId}-content-${encodedValue}`;

  return (
    <div
      role="tabpanel"
      id={contentId}
      aria-labelledby={triggerId}
      tabIndex={0}
      className={`pt-4 outline-none ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
