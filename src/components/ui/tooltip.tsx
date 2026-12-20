
"use client";

import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type HTMLAttributes,
} from "react";

export type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
  delay: number;
}

const TooltipContext = createContext<TooltipContextType | null>(null);

function useTooltip() {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error("Tooltip components must be used inside Tooltip.");
  }

  return context;
}

interface TooltipProps {
  children: ReactNode;
  delay?: number;
  defaultOpen?: boolean;
}

export function Tooltip({
  children,
  delay = 300,
  defaultOpen = false,
}: TooltipProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <TooltipContext.Provider value={{ open, setOpen, delay }}>
      {children}
    </TooltipContext.Provider>
  );
}

interface TooltipTriggerProps {
  children: ReactNode;
  className?: string;
}

export function TooltipTrigger({
  children,
  className = "",
}: TooltipTriggerProps) {
  const { setOpen, delay } = useTooltip();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleOpen = () => {
    clearTimer();
    timeoutRef.current = setTimeout(() => {
      setOpen(true);
    }, delay);
  };

  const handleClose = () => {
    clearTimer();
    setOpen(false);
  };

  useEffect(() => {
    return clearTimer;
  }, []);

  return (
    <span
      className={`inline-flex ${className}`}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
    >
      {children}
    </span>
  );
}

interface TooltipContentProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  side?: TooltipSide;
}

export function TooltipContent({
  children,
  side = "top",
  className = "",
  ...props
}: TooltipContentProps) {
  const { open } = useTooltip();

  if (!open) return null;

  const sideStyles: Record<TooltipSide, string> = {
    top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
    bottom: "left-1/2 top-full mt-2 -translate-x-1/2",
    left: "right-full top-1/2 mr-2 -translate-y-1/2",
    right: "left-full top-1/2 ml-2 -translate-y-1/2",
  };

  return (
    <div
      role="tooltip"
      className={`
        pointer-events-none absolute z-50 w-max max-w-xs
        rounded-md border border-border
        bg-secondary px-3 py-2
        text-xs font-medium text-foreground
        shadow-lg shadow-black/30
        ${sideStyles[side]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
