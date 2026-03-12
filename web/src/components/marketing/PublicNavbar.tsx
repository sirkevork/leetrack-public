"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Menu, X, ChevronDown, Music, TrendingUp, Monitor } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface PublicNavbarProps {
  user: { id: string; email?: string } | null;
}

const megaMenuItems = [
  {
    icon: Music,
    title: "Coaching Engine",
    description:
      "AI analyzes your track section by section and coaches you in your DAW's language.",
    href: "/features#coaching",
  },
  {
    icon: TrendingUp,
    title: "Track Your Progress",
    description:
      "Completion scores, skill radar chart, and pattern detection across all your sessions.",
    href: "/features#progress",
  },
  {
    icon: Monitor,
    title: "Supported DAWs",
    description:
      "FL Studio, Ableton, Logic Pro, Pro Tools, Studio One, Bitwig, Cubase, Reaper.",
    href: "/features#daws",
  },
];

export default function PublicNavbar({ user }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const st = ScrollTrigger.create({
      start: "top -100",
      onUpdate: (self) => {
        // Always visible within first 100px of page
        if (window.scrollY < 100) {
          gsap.to(header, { y: 0, duration: 0.3, ease: "power2.out" });
        } else if (self.direction === 1) {
          // Scrolling DOWN — hide navbar
          gsap.to(header, { y: -80, duration: 0.3, ease: "power2.out" });
        } else {
          // Scrolling UP — show navbar
          gsap.to(header, { y: 0, duration: 0.3, ease: "power2.out" });
        }
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="navbar-container w-full border-b border-border-subtle bg-background/80 backdrop-blur-xl sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between relative">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary flex items-center justify-center font-bold tracking-tighter font-sans transition-colors group-hover:border-primary/60">
            LT
          </div>
          <span className="font-bold text-lg tracking-wide text-foreground hidden sm:block">
            Leetrack
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {/* Features with mega-menu */}
          <div
            className="relative"
            onMouseEnter={() => setFeaturesOpen(true)}
            onMouseLeave={() => setFeaturesOpen(false)}
          >
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface/50 transition-colors">
              Features
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${featuresOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Mega Menu */}
            <div
              className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[560px] transition-all duration-200 ${
                featuresOpen
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-2 pointer-events-none"
              }`}
            >
              <div className="bg-surface border border-border-subtle rounded-2xl p-5 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                <div className="grid grid-cols-3 gap-3">
                  {megaMenuItems.map(({ icon: Icon, title, description, href }) => (
                    <Link
                      key={title}
                      href={href}
                      className="flex flex-col gap-3 p-3 rounded-xl hover:bg-surface-hover transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground mb-1">{title}</p>
                        <p className="text-xs text-muted leading-relaxed">{description}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-border-subtle">
                  <Link
                    href="/features"
                    className="text-xs font-mono text-primary/60 hover:text-primary transition-colors uppercase tracking-widest"
                  >
                    View all features →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/pricing"
            className="px-4 py-2 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface/50 transition-colors"
          >
            Pricing
          </Link>
          <Link
            href="/blog"
            className="px-4 py-2 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface/50 transition-colors"
          >
            Blog
          </Link>
        </nav>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <ThemeToggle />
          {user ? (
            <Link
              href="/app"
              className="text-sm font-bold text-white bg-secondary hover:bg-secondary/90 transition-colors px-5 py-2 rounded-full shadow-[0_0_15px_rgba(4,150,255,0.3)]"
            >
              Open App
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-muted hover:text-foreground transition-colors px-3 py-2"
              >
                Log In
              </Link>
              <Link
                href="/login"
                className="text-sm font-bold text-white bg-secondary hover:bg-secondary/90 transition-colors px-5 py-2.5 rounded-full shadow-[0_0_15px_rgba(4,150,255,0.25)] hover:shadow-[0_0_20px_rgba(4,150,255,0.4)]"
              >
                Start Free →
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 text-muted hover:text-foreground transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-subtle bg-background/95 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
            <Link
              href="/features"
              className="text-sm font-medium text-muted hover:text-foreground py-2.5 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="text-sm font-medium text-muted hover:text-foreground py-2.5 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Pricing
            </Link>
            <Link
              href="/blog"
              className="text-sm font-medium text-muted hover:text-foreground py-2.5 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Blog
            </Link>
            <div className="border-t border-border-subtle pt-4 mt-2 flex flex-col gap-3">
              {user ? (
                <Link
                  href="/app"
                  className="text-sm font-bold text-white bg-secondary px-4 py-3 rounded-full text-center"
                  onClick={() => setMobileOpen(false)}
                >
                  Open App
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-medium text-foreground text-center py-2"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/login"
                    className="text-sm font-bold text-white bg-secondary px-4 py-3 rounded-full text-center"
                    onClick={() => setMobileOpen(false)}
                  >
                    Start Free →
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
