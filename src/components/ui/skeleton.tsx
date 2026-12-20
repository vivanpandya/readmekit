
import type { HTMLAttributes } from "react";

export type SkeletonVariant = "default" | "circular" | "text";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  animated?: boolean;
}

const variantStyles: Record<SkeletonVariant, string> = {
  default: "rounded-lg",
  circular: "rounded-full",
  text: "rounded-md",
};

export default function Skeleton({
  variant = "default",
  width,
  height,
  animated = true,
  className = "",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`
        bg-secondary
        ${variantStyles[variant]}
        ${animated ? "animate-pulse" : ""}
        ${className}
      `}
      style={{
        width: width ?? "100%",
        height: height ?? (variant === "text" ? "1rem" : "120px"),
        ...style,
      }}
      {...props}
    />
  );
}
