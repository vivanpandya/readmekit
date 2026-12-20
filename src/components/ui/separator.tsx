
import type { HTMLAttributes } from "react";

export type SeparatorOrientation = "horizontal" | "vertical";

export type SeparatorVariant = "default" | "subtle" | "strong";

interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: SeparatorOrientation;
  variant?: SeparatorVariant;
  decorative?: boolean;
}

const variantStyles: Record<SeparatorVariant, string> = {
  default: "bg-border",
  subtle: "bg-secondary",
  strong: "bg-[#484F58]",
};

export default function Separator({
  orientation = "horizontal",
  variant = "default",
  decorative = true,
  className = "",
  ...props
}: SeparatorProps) {
  const isHorizontal = orientation === "horizontal";

  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={`
        shrink-0
        ${isHorizontal ? "h-px w-full" : "h-full w-px"}
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    />
  );
}
