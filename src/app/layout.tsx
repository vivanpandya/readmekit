import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),

  title: {
    default: "ReadmeKit | GitHub README Toolkit",
    template: "%s | ReadmeKit",
  },

  description:
    "Create, convert, split and format GitHub-ready README.md files with ReadmeKit. Free, privacy-first and 100% client-side.",

  applicationName: "ReadmeKit",

  keywords: [
    "ReadmeKit",
    "README generator",
    "Markdown editor",
    "DOCX to Markdown",
    "Markdown formatter",
    "GitHub README",
    "Markdown tools",
    "Mermaid editor",
  ],

  authors: [{ name: "ReadmeKit" }],
  creator: "ReadmeKit",
  publisher: "ReadmeKit",

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/icons/favicon.svg",
  },

  openGraph: {
    type: "website",
    siteName: "ReadmeKit",
    title: "ReadmeKit | GitHub README Toolkit",
    description:
      "Your complete privacy-first toolkit for creating and managing GitHub README files.",
  },

  twitter: {
    card: "summary_large_image",
    title: "ReadmeKit | GitHub README Toolkit",
    description: "Create, convert and format GitHub-ready README files directly in your browser.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D1117",
  colorScheme: "dark",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: Readonly<RootLayoutProps>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-canvas font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
