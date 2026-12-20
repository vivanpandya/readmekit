
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronRight, Check } from "lucide-react";

interface DropdownContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropdownContext = createContext<DropdownContextType | null>(null);

function useDropdown() {
  const context = useContext(DropdownContext);

  if (!context) {
    throw new Error(
      "Dropdown menu components must be used inside DropdownMenu."
    );
  }

  return context;
}

interface DropdownMenuProps {
  children: ReactNode;
}

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={menuRef} className="relative inline-block">
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

interface DropdownMenuTriggerProps
  extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function DropdownMenuTrigger({
  children,
  className = "",
  ...props
}: DropdownMenuTriggerProps) {
  const { open, setOpen } = useDropdown();

  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}

interface DropdownMenuContentProps {
  children: ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
}

export function DropdownMenuContent({
  children,
  className = "",
  align = "end",
}: DropdownMenuContentProps) {
  const { open } = useDropdown();

  if (!open) return null;

  const alignment = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  };

  return (
    <div
      role="menu"
      className={`
        absolute top-full z-50 mt-2 min-w-52
        rounded-lg border border-border
        bg-surface p-1.5 shadow-xl shadow-black/30
        ${alignment[align]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface DropdownMenuItemProps
  extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  inset?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export function DropdownMenuItem({
  children,
  className = "",
  inset = false,
  destructive = false,
  disabled = false,
  onSelect,
  onClick,
  ...props
}: DropdownMenuItemProps) {
  const { setOpen } = useDropdown();

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          onSelect?.();
          setOpen(false);
        }
      }}
      className={`
        flex w-full items-center gap-2 rounded-md px-3 py-2
        text-left text-sm transition-colors
        disabled:pointer-events-none disabled:opacity-40
        ${
          destructive
            ? "text-red-400 hover:bg-red-500/10"
            : "text-[#C9D1D9] hover:bg-border hover:text-foreground"
        }
        ${inset ? "pl-9" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <div className="my-1 h-px bg-border" role="separator" />;
}

interface DropdownMenuLabelProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  inset?: boolean;
}

export function DropdownMenuLabel({
  children,
  className = "",
  inset = false,
  ...props
}: DropdownMenuLabelProps) {
  return (
    <div
      className={`
        px-3 py-2 text-xs font-semibold uppercase
        tracking-wider text-muted-foreground
        ${inset ? "pl-9" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

interface DropdownMenuCheckboxItemProps {
  children: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function DropdownMenuCheckboxItem({
  children,
  checked,
  onCheckedChange,
  disabled = false,
}: DropdownMenuCheckboxItemProps) {
  const { setOpen } = useDropdown();

  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        onCheckedChange(!checked);
        setOpen(false);
      }}
      className="
        flex w-full items-center gap-2 rounded-md px-3 py-2
        text-left text-sm text-[#C9D1D9]
        transition-colors hover:bg-border
        disabled:opacity-40
      "
    >
      <span className="flex h-4 w-4 items-center justify-center">
        {checked && <Check size={14} />}
      </span>
      {children}
    </button>
  );
}

interface DropdownMenuSubTriggerProps {
  children: ReactNode;
  className?: string;
}

export function DropdownMenuSubTrigger({
  children,
  className = "",
}: DropdownMenuSubTriggerProps) {
  return (
    <button
      type="button"
      disabled
      className={`
        flex w-full items-center justify-between rounded-md
        px-3 py-2 text-left text-sm text-muted-foreground
        opacity-70 ${className}
      `}
    >
      {children}
      <ChevronRight size={15} />
    </button>
  );
}
