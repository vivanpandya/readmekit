
import Link from "next/link";
import {
  ShieldCheck,
  Zap,
  LockKeyhole,
  CheckCircle2,
  Code2,
  ArrowRight,
} from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

import Hero from "@/components/homepage/hero";
import ToolGrid from "@/components/homepage/tool-grid";

const features = [
  {
    icon: ShieldCheck,
    title: "100% Private",
    description:
      "Your files stay on your device. No uploads to external servers.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "Everything runs directly in your browser without server delays.",
  },
  {
    icon: LockKeyhole,
    title: "No Backend",
    description:
      "No accounts, no tracking and no external API dependencies.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-canvas text-foreground">

      {/* NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <Hero />

      {/* TOOLS SECTION */}
      <ToolGrid />

      {/* PRIVACY AND FEATURES SECTION */}
      <section
        id="features"
        className="border-y border-border bg-canvas/60 px-5 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                <ShieldCheck
                  size={25}
                  className="text-success"
                />
              </div>
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Your files. Your device. Your privacy.
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              ReadmeKit is designed with a privacy-first
              architecture. Your documents are processed
              locally in your browser.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-border bg-canvas p-7"
                >
                  <Icon
                    size={24}
                    className="mb-5 text-success"
                  />

                  <h3 className="text-base font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-success" />
              No file uploads
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-success" />
              No external APIs
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-success" />
              No account required
            </span>
          </div>

        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="px-5 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-4xl text-center">

          <div className="mb-5 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-canvas">
              <Code2 size={24} className="text-primary" />
            </div>
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Documentation made simple.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-muted-foreground">
            From converting Word documents to generating
            Markdown tables and building technical diagrams,
            ReadmeKit brings essential documentation tools
            together in one simple workspace.
          </p>

          <Link
            href="#tools"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1F6FEB]"
          >
            Start Creating
            <ArrowRight size={16} />
          </Link>

        </div>
      </section>

      {/* FOOTER */}
      <Footer />

    </main>
  );
}
