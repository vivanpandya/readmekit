
import Link from "next/link";

import {
  ArrowLeft,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

interface ToolHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  category?: string;
  backHref?: string;
  backLabel?: string;
  showPrivacy?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export default function ToolHeader({
  title,
  description,
  icon: Icon,
  category = "TOOL",
  backHref = "/#tools",
  backLabel = "All Tools",
  showPrivacy = true,
  action,
  className = "",
}: ToolHeaderProps) {
  return (
    <section
      className={`w-full border-b border-border bg-canvas ${className}`}
    >
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">

        {/* Back Navigation */}
        <Link
          href={backHref}
          className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-primary-hover"
        >
          <ArrowLeft size={14} />
          {backLabel}
        </Link>

        {/* Tool Information */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">

          <div className="flex min-w-0 items-start gap-4">

            {/* Tool Icon */}
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary-hover sm:size-14">
              <Icon size={25} strokeWidth={1.8} />
            </div>

            {/* Title and Description */}
            <div className="min-w-0">

              <div className="mb-2 flex flex-wrap items-center gap-2">

                <span className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[9px] font-medium tracking-wider text-muted-foreground">
                  {category}
                </span>

                {showPrivacy && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-privacy/20 bg-privacy/6 px-2 py-1 text-[9px] font-medium text-privacy">
                    <ShieldCheck size={11} />
                    PRIVATE & SECURE
                  </span>
                )}

              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {description}
              </p>

            </div>
          </div>

          {/* Optional Action */}
          {action && (
            <div className="flex shrink-0 items-center sm:pt-2">
              {action}
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
