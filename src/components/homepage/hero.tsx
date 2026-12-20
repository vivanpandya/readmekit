
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  FileCode2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const previewLines = [
  { number: "01", content: "# My Awesome Project", color: "text-foreground" },
  { number: "02", content: "", color: "" },
  { number: "03", content: "A simple description of your project.", color: "text-muted-foreground" },
  { number: "04", content: "", color: "" },
  { number: "05", content: "## Features", color: "text-primary-hover" },
  { number: "06", content: "- Easy to use", color: "text-[#C9D1D9]" },
  { number: "07", content: "- Fast and reliable", color: "text-[#C9D1D9]" },
  { number: "08", content: "- Open source", color: "text-[#C9D1D9]" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-canvas">

      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-1/2 top-0 h-105 w-175 -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[120px]" />

        <div className="absolute inset-0 bg-[linear-gradient(to_right,#30363D12_1px,transparent_1px),linear-gradient(to_bottom,#30363D12_1px,transparent_1px)] bg-size-[48px_48px] mask-[linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-28">

        {/* Left: Hero Content */}
        <div className="max-w-2xl">

          {/* Privacy Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-privacy/25 bg-privacy/[0.07] px-3 py-1.5">
            <ShieldCheck size={14} className="text-privacy" />

            <span className="text-xs font-medium text-privacy">
              100% Client-side · Privacy First
            </span>

            <Sparkles size={12} className="text-privacy" />
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Everything you need to build a{" "}
            <span className="text-primary-hover">
              better README.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Create, convert, format and manage your GitHub README files
            with one simple toolkit. No uploads, no backend, just
            powerful tools running directly in your browser.
          </p>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">

            <Link
              href="/tools/readme-builder"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1F6FEB]"
            >
              <FileCode2 size={17} />
              Create README
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="#tools"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:border-[#8B949E] hover:bg-secondary"
            >
              Explore Tools
              <ArrowUpRight size={16} />
            </Link>

          </div>

          {/* Trust Points */}
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={14} className="text-privacy" />
              No account required
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={14} className="text-privacy" />
              No file uploads
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check size={14} className="text-privacy" />
              Free to use
            </div>

          </div>
        </div>

        {/* Right: Markdown Preview Card */}
        <div className="relative mx-auto w-full max-w-xl">

          {/* Floating Label */}
          <div className="absolute -right-2 -top-4 z-10 flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 shadow-xl sm:-right-4">
            <span className="size-2 rounded-full bg-privacy" />
            <span className="font-mono text-[11px] text-[#C9D1D9]">
              Live Markdown
            </span>
          </div>

          {/* Editor Card */}
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-2xl shadow-black/20">

            {/* Window Header */}
            <div className="flex h-12 items-center justify-between border-b border-border px-4">

              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#FF5F57]" />
                <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="size-2.5 rounded-full bg-[#28C840]" />
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileCode2 size={14} />
                README.md
              </div>

              <Code2 size={15} className="text-[#6E7681]" />
            </div>

            {/* Editor Tabs */}
            <div className="flex h-10 items-center border-b border-border px-4">
              <div className="flex h-full items-center gap-2 border-b-2 border-primary px-2 text-xs text-foreground">
                <Code2 size={13} />
                editor.md
              </div>

              <div className="ml-4 flex items-center gap-2 text-xs text-[#6E7681]">
                Preview
              </div>
            </div>

            {/* Code Preview */}
            <div className="overflow-hidden px-3 py-5 sm:px-5">
              <div className="space-y-1 font-mono text-xs leading-7 sm:text-[13px]">

                {previewLines.map((line) => (
                  <div
                    key={line.number}
                    className="flex min-w-0 gap-5"
                  >
                    <span className="w-5 shrink-0 text-right text-[#484F58]">
                      {line.number}
                    </span>

                    <span className={`min-w-0 wrap-break-word ${line.color}`}>
                      {line.content || "\u00A0"}
                    </span>
                  </div>
                ))}

              </div>
            </div>

            {/* Editor Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-canvas px-4 py-3">

              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <ShieldCheck size={13} className="text-privacy" />
                Processed locally in your browser
              </div>

              <span className="font-mono text-[10px] text-[#6E7681]">
                Markdown
              </span>

            </div>
          </div>

          {/* Bottom Decoration */}
          <div className="absolute -bottom-5 -left-4 z-0 h-20 w-20 rounded-full border border-primary/20" />
        </div>

      </div>
    </section>
  );
}
