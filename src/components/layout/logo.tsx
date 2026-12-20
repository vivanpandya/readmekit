
import Link from "next/link";
import { Code2 } from "lucide-react";

interface LogoProps {
  href?: string;
  showText?: boolean;
  iconSize?: number;
  className?: string;
}

export default function Logo({
  href = "/",
  showText = true,
  iconSize = 20,
  className = "",
}: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="ReadmeKit homepage"
      className={`group inline-flex w-fit items-center gap-2.5 ${className}`}
    >
      {/* Logo Icon */}
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary-hover transition-all duration-200 group-hover:border-primary/60 group-hover:bg-primary/15">
        <Code2
          size={iconSize}
          strokeWidth={2}
        />
      </div>

      {/* Brand Name */}
      {showText && (
        <span className="text-lg font-bold tracking-tight text-foreground">
          Readme<span className="text-primary-hover">Kit</span>
        </span>
      )}
    </Link>
  );
}
