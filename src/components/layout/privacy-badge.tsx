
import { ShieldCheck, LockKeyhole } from "lucide-react";

interface PrivacyBadgeProps {
  label?: string;
  description?: string;
  variant?: "default" | "compact";
  className?: string;
  showIcon?: boolean;
}

export default function PrivacyBadge({
  label = "100% Client-side",
  description,
  variant = "default",
  className = "",
  showIcon = true,
}: PrivacyBadgeProps) {
  const isCompact = variant === "compact";

  return (
    <div
      className={`
        inline-flex w-fit items-center gap-2
        rounded-lg border border-privacy/25
        bg-privacy/6
        ${isCompact ? "px-2.5 py-1.5" : "px-3 py-2"}
        ${className}
      `}
      role="note"
      aria-label="Privacy information"
    >
      {showIcon && (
        <div className="shrink-0 text-privacy">
          {isCompact ? (
            <LockKeyhole size={14} />
          ) : (
            <ShieldCheck size={17} />
          )}
        </div>
      )}

      <div className="min-w-0">
        <p
          className={`
            font-semibold text-privacy
            ${isCompact ? "text-[11px]" : "text-xs"}
          `}
        >
          {label}
        </p>

        {description && (
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
