"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Plus,
  Music,
  MessageCircle,
  Library,
  TrendingUp,
  Trophy,
  Settings,
  Crown,
  Zap,
  LogOut,
  Menu,
  X,
  Mic2,
  Gift,
  ListOrdered,
  BookOpen,
} from "lucide-react";
import { useState } from "react";

interface AppSidebarProps {
  user: { id: string; email?: string } | null;
  profile: {
    display_name?: string | null;
    subscription_tier?: string | null;
  } | null;
}

const mainNavItems = [
  { label: "Dashboard", href: "/app", icon: Home },
  { label: "New Session", href: "/app/new", icon: Plus },
  { label: "My Tracks", href: "/app/tracks", icon: Music },
  { label: "Track Triage", href: "/app/triage", icon: ListOrdered },
  { label: "Chat Coach", href: "/app/chat", icon: MessageCircle },
  { label: "Genre Library", href: "/app/genres", icon: Library },
  { label: "Progress", href: "/app/progress", icon: TrendingUp },
  { label: "Learning", href: "/app/learn", icon: BookOpen },
  { label: "Challenges", href: "/app/challenges", icon: Trophy },
  { label: "Referrals", href: "/app/refer", icon: Gift },
];

function TierBadge({ tier }: { tier: string | null | undefined }) {
  if (!tier || tier === "free") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface border border-border-subtle rounded text-[10px] font-bold tracking-widest text-muted uppercase">
        <Zap className="w-2.5 h-2.5 text-secondary" />
        Free
      </span>
    );
  }
  if (tier === "pro") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 border border-primary/30 rounded text-[10px] font-bold tracking-widest text-primary uppercase shadow-[0_0_8px_rgba(166,236,224,0.1)]">
        <Crown className="w-2.5 h-2.5" />
        Pro
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary/10 border border-secondary/30 rounded text-[10px] font-bold tracking-widest text-secondary uppercase shadow-[0_0_8px_rgba(255,51,102,0.1)]">
      <Crown className="w-2.5 h-2.5" />
      Studio
    </span>
  );
}

export default function AppSidebar({ user, profile }: AppSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    // Dashboard is only active at exact /app
    if (href === "/app") return pathname === "/app";
    return pathname.startsWith(href);
  };

  const displayName =
    profile?.display_name ||
    user?.email?.split("@")[0] ||
    "Producer";

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-border-subtle">
        <Link
          href="/app"
          className="flex items-center gap-3 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary shadow-[0_0_10px_rgba(166,236,224,0.2)] flex items-center justify-center font-bold tracking-tighter font-sans transition-all group-hover:border-primary/80 group-hover:shadow-[0_0_15px_rgba(166,236,224,0.4)]">
            LT
          </div>
          <span className="font-bold text-lg tracking-wide text-foreground font-sans">
            Leetrack
          </span>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
        {mainNavItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm font-semibold tracking-wide transition-all ${
              isActive(href)
                ? "border-l-2 border-primary bg-white/[0.04] text-primary"
                : "border-l-2 border-transparent text-muted hover:text-foreground hover:bg-white/[0.03]"
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive(href) ? "text-primary" : "text-muted"
              }`}
            />
            {label}
            {/* Highlight the "New Session" item visually */}
            {href === "/app/new" && !isActive(href) && (
              <span className="ml-auto text-[9px] font-bold tracking-widest text-primary/60 bg-primary/5 border border-primary/10 px-1.5 py-0.5 rounded uppercase">
                New
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-border-subtle flex flex-col gap-1">
        <Link
          href="/app/settings"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm font-semibold tracking-wide transition-all ${
            isActive("/app/settings")
              ? "border-l-2 border-primary bg-white/[0.04] text-primary"
              : "border-l-2 border-transparent text-muted hover:text-foreground hover:bg-white/[0.03]"
          }`}
        >
          <Settings
            className={`w-4 h-4 shrink-0 ${
              isActive("/app/settings") ? "text-primary" : "text-muted"
            }`}
          />
          Settings
        </Link>

        {/* User Info */}
        <div className="px-3 py-3 mt-2 rounded-lg bg-surface/50 border border-border-subtle flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Mic2 className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{displayName}</p>
            <TierBadge tier={profile?.subscription_tier} />
          </div>
        </div>

        {/* Sign Out */}
        <form action="/auth/signout" method="post" className="mt-1">
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold tracking-wide text-muted hover:text-secondary hover:bg-secondary/5 transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 min-h-screen border-r border-border-subtle sticky top-0 h-screen overflow-hidden" style={{ background: "var(--sidebar-bg)" }}>
        <SidebarContent />
      </aside>

      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-background/95 backdrop-blur-xl border-b border-border-subtle flex items-center px-4 justify-between">
        <Link href="/app" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-surface border border-primary/30 text-primary flex items-center justify-center font-bold text-xs font-sans">
            LT
          </div>
          <span className="font-bold text-base text-foreground font-sans">Leetrack</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-muted hover:text-foreground transition-colors"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="lg:hidden fixed top-0 left-0 z-50 w-72 h-full border-r border-border-subtle flex flex-col shadow-2xl" style={{ background: "var(--sidebar-bg)" }}>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}
