import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable Next.js Cache Components.
  cacheComponents: true,

  // Required alongside Cache Components in Next.js 16.
  partialPrefetching: true,

  // Enable partial prefetching.
  experimental: {
    // Keep experimental options here only when supported
    // by your installed Next.js version.
  },

  // Turbopack configuration.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Build optimizations.
  poweredByHeader: false,

  // Strict React mode.
  reactStrictMode: true,
};

export default nextConfig;
