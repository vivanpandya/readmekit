
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const srcPath = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": srcPath,
    },
  },

  test: {
    // Test environment for utility and logic tests.
    environment: "node",

    // Discover test files.
    include: [
      "src/**/*.{test,spec}.{ts,tsx}",
      "tests/**/*.{test,spec}.{ts,tsx}",
    ],

    // Exclude generated and dependency directories.
    exclude: [
      "node_modules/**",
      ".next/**",
      "dist/**",
      "build/**",
      "coverage/**",
    ],

    // Test execution settings.
    globals: false,
    clearMocks: true,
    restoreMocks: true,
    mockReset: true,

    // Test reporting.
    reporters: ["default"],

    // Restore mocks and isolate test files.
    isolate: true,
  },
});