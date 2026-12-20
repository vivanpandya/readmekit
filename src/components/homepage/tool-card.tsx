
import Link from "next/link";
import {
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";

interface ToolCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  category?: string;
  featured?: boolean;
  className?: string;
}

export default function ToolCard({
  title,
  description,
  href,
  icon: Icon,
  category = "TOOL",
  featured = false,
  className = "",
}: ToolCardProps) {
  return (
    <Link
      href={href}
      className={`
        group relative flex h-full min-h-52 flex-col
        overflow-hidden rounded-xl border
        bg-surface p-5
        transition-all duration-200
        hover:-translate-y-1
        hover:border-primary/60
        hover:bg-[#1C2129]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        ${featured ? "border-primary/40" : "border-border"}
        ${className}
      `}
    >
      {/* Card Top */}
      <div className="flex items-start justify-between">

        <div
          className={`
            flex size-11 items-center justify-center
            rounded-lg border
            ${
              featured
                ? "border-primary/30 bg-primary/10 text-primary-hover"
                : "border-border bg-canvas text-muted-foreground group-hover:text-primary-hover"
            }
            transition-colors
          `}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <span className="rounded-md border border-border px-2 py-1 font-mono text-[9px] font-medium tracking-wider text-muted-foreground">
          {category}
        </span>
      </div>

      {/* Card Content */}
      <div className="mt-6 flex-1">

        <h3 className="text-base font-semibold text-foreground transition-colors group-hover:text-primary-hover">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Card Footer */}
      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">

        <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary-hover">
          Open tool
        </span>

        <ArrowUpRight
          size={17}
          className="text-[#6E7681] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-hover"
        />
      </div>
    </Link>
  );
}
