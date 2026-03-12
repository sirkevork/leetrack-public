"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface PublicNavbarProps {
  user: { id: string; email?: string } | null;
}

const navLinks = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export default function PublicNavbar({ user }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full border-b border-border-subtle bg-background/80 backdrop-blur-xl sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary shadow-[0_0_10px_rgba(166,236,224,0.2)] flex items-center justify-center font-bold tracking-tighter font-sans transition-all group-hover:border-primary/80 group-hover:shadow-[0_0_15px_rgba(166,236,224,0.4)]">
            LT
          </div>
          <span className="font-bold text-lg tracking-wide text-foreground font-sans hidden sm:block">
            Leetrack
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-muted uppercase">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Controls */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {user ? (
            <Link
              href="/app"
              className="text-xs font-bold tracking-wider text-background bg-primary hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(166,236,224,0.3)] hover:shadow-[0_0_20px_rgba(166,236,224,0.5)] px-5 py-2 rounded uppercase"
            >
              Open App
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-bold tracking-wider text-muted hover:text-foreground transition-colors px-4 py-2 uppercase"
              >
                Log In
              </Link>
              <Link
                href="/login"
                className="text-xs font-bold tracking-wider text-background bg-primary hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(166,236,224,0.3)] hover:shadow-[0_0_20px_rgba(166,236,224,0.5)] px-5 py-2 rounded uppercase"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 text-muted hover:text-foreground transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-subtle bg-background/95 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-4 flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-semibold tracking-wider text-muted hover:text-foreground transition-colors uppercase py-1"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-border-subtle pt-4 flex flex-col gap-3">
              {user ? (
                <Link
                  href="/app"
                  className="text-sm font-bold tracking-wider text-background bg-primary px-4 py-2.5 rounded text-center uppercase"
                  onClick={() => setMobileOpen(false)}
                >
                  Open App
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-bold tracking-wider text-foreground hover:text-primary transition-colors uppercase py-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/login"
                    className="text-sm font-bold tracking-wider text-background bg-primary px-4 py-2.5 rounded text-center uppercase"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
