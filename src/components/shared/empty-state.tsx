
import type { ReactNode } from "react";

import {
  FileText,
  FolderOpen,
  Search,
  Upload,
  type LucideIcon,
} from "lucide-react";

import ActionButton from "@/components/shared/action-button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  children?: ReactNode;
  className?: string;
  iconClassName?: string;
}

export default function EmptyState({
  title = "Nothing here yet",
  description = "Get started by adding some content.",
  icon: Icon = FileText,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  children,
  className = "",
  iconClassName = "",
}: EmptyStateProps) {
  return (
    <div
      className={`
        flex min-h-72 w-full flex-col
        items-center justify-center
        rounded-xl border border-dashed
        border-border bg-canvas
        px-5 py-10 text-center
        ${className}
      `}
      role="status"
    >
      {/* Icon */}
      <div
        className={`
          mb-5 flex size-14 items-center
          justify-center rounded-2xl
          border border-border
          bg-surface text-muted-foreground
          ${iconClassName}
        `}
      >
        <Icon size={25} strokeWidth={1.7} />
      </div>

      {/* Text Content */}
      <div className="max-w-sm">
        <h3 className="text-base font-semibold text-foreground">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Custom Content */}
      {children && (
        <div className="mt-5 w-full max-w-sm">
          {children}
        </div>
      )}

      {/* Actions */}
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">

          {actionLabel && onAction && (
            <ActionButton
              variant="primary"
              size="md"
              onClick={onAction}
            >
              {actionLabel}
            </ActionButton>
          )}

          {secondaryActionLabel && onSecondaryAction && (
            <ActionButton
              variant="outline"
              size="md"
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </ActionButton>
          )}

        </div>
      )}
    </div>
  );
}

// Preset icon exports for convenient usage.
export const EmptyStateIcons = {
  File: FileText,
  Folder: FolderOpen,
  Search,
  Upload,
};
