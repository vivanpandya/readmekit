
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Menu,
  X,
  ArrowUpRight,
  Wrench,
} from "lucide-react";

import Logo from "@/components/layout/logo";

const navLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Tools",
    href: "/#tools",
  },
  {
    label: "README Builder",
    href: "/tools/readme-builder",
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-canvas/95 backdrop-blur-md">

      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"
      >

        {/* Brand Logo */}
        <Logo />

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}

        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center md:flex">
          <Link
            href="/tools/readme-builder"
            className="group inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1F6FEB]"
          >
            <Wrench size={14} />
            Get Started

            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface text-[#C9D1D9] transition-colors hover:bg-secondary md:hidden"
        >
          {mobileMenuOpen ? (
            <X size={19} />
          ) : (
            <Menu size={19} />
          )}
        </button>

      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-canvas px-5 py-4 md:hidden"
        >

          <div className="mx-auto flex max-w-7xl flex-col gap-1">

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobileMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}

            <div className="my-2 border-t border-border" />

            <Link
              href="/tools/readme-builder"
              onClick={closeMobileMenu}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1F6FEB]"
            >
              <Wrench size={15} />
              Get Started
              <ArrowUpRight size={14} />
            </Link>

          </div>
        </div>
      )}

    </header>
  );
}
