
import Link from "next/link";
import { cacheLife } from "next/cache";

import {
  ArrowUpRight,
  Code2,
  ShieldCheck,
  Heart,
} from "lucide-react";

const toolLinks = [
  {
    label: "Word to README",
    href: "/tools/docx-to-readme",
  },
  {
    label: "Split Large README",
    href: "/tools/split-readme",
  },
  {
    label: "README Builder",
    href: "/tools/readme-builder",
  },
  {
    label: "Table Generator",
    href: "/tools/table-generator",
  },
  {
    label: "Mermaid Editor",
    href: "/tools/mermaid-editor",
  },
  {
    label: "README Formatter",
    href: "/tools/readme-formatter",
  },
];

const quickLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "All Tools",
    href: "/#tools",
  },
  {
    label: "README Builder",
    href: "/tools/readme-builder",
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-canvas">

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Main Footer */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

          {/* Brand Information */}
          <div className="lg:col-span-1">

            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="ReadmeKit homepage"
            >
              <div className="flex size-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary-hover">
                <Code2 size={19} />
              </div>

              <span className="text-lg font-bold tracking-tight text-foreground">
                Readme<span className="text-primary-hover">Kit</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-6 text-muted-foreground">
              Everything you need to create, convert and manage
              professional GitHub README files in one place.
            </p>

            {/* Privacy Indicator */}
            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-privacy/20 bg-privacy/6 px-3 py-2">
              <ShieldCheck
                size={15}
                className="text-privacy"
              />

              <span className="text-xs font-medium text-privacy">
                100% Client-side
              </span>
            </div>
          </div>

          {/* Tools Links */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              Tools
            </h3>

            <ul className="space-y-3">
              {toolLinks.map((tool) => (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary-hover"
                  >
                    {tool.label}

                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary-hover"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-foreground">
              Built for Developers
            </h3>

            <p className="text-sm leading-6 text-muted-foreground">
              A simple and privacy-first workspace designed
              to make README creation easier for everyone.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <Code2 size={14} className="text-primary-hover" />
              Built with Next.js and TypeScript
            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col gap-4 border-t border-border py-6 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-muted-foreground">
            © {currentYear} ReadmeKit. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            Made for developers with
            <Heart
              size={12}
              className="mx-1 fill-destructive text-destructive"
            />
            and Markdown.
          </div>

          <span className="font-mono text-[10px] text-[#6E7681]">
            PRIVACY FIRST · ALWAYS
          </span>

        </div>

      </div>
    </footer>
  );
}
