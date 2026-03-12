"use client";

import { useState, Suspense } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

// ── Waveform bar heights for the left-panel decoration ──────────────────────

const WAVEFORM_BARS = [
  12, 22, 38, 52, 68, 78, 85, 90, 82, 70, 55, 42, 35, 48, 62, 78,
  92, 96, 88, 76, 62, 50, 40, 33, 44, 58, 74, 88, 82, 68, 54, 44,
];

const DROP_START = 16;
const DROP_END = 27;

// ── Auth form inner component ─────────────────────────────────────────────
// Extracted so that useSearchParams() is inside a <Suspense> boundary,
// which Next.js App Router requires to avoid static render bailout.

function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  // Read referral code from the URL — e.g. /login?ref=<referrer_user_id>
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/app");
      router.refresh();
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Store the referrer's user ID in auth metadata so auth/callback can
        // write it to profiles.referred_by after email confirmation.
        data: refCode ? { referred_by: refCode } : undefined,
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      if (data.session) {
        router.push("/onboarding");
        router.refresh();
      } else {
        setError("Check your email for the confirmation link.");
      }
    }
    setLoading(false);
  };

  // For OAuth flows, forward the ref code so the callback route can attribute it
  const oauthCallback = `${location.origin}/auth/callback${
    refCode ? `?ref=${encodeURIComponent(refCode)}` : ""
  }`;

  const handleGoogleLogin = async () => {
    setOauthLoading("google");
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: oauthCallback },
    });
  };

  const handleDiscordLogin = async () => {
    setOauthLoading("discord");
    await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: oauthCallback },
    });
  };

  const busy = loading || oauthLoading !== null;

  return (
    <div className="w-full max-w-sm relative z-10">
      {/* Mobile logo */}
      <Link
        href="/"
        className="lg:hidden flex items-center gap-3 group w-fit mb-10"
      >
        <div className="w-9 h-9 rounded-lg bg-surface border border-primary/30 flex items-center justify-center font-black font-mono text-sm text-primary shadow-[0_0_10px_rgba(166,236,224,0.2)] group-hover:border-primary/60 transition-colors">
          LT
        </div>
        <span className="text-base font-bold text-foreground font-sans tracking-wide">
          Leetrack
        </span>
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-sans font-extrabold text-foreground tracking-tight mb-2">
          Welcome back
        </h2>
        <p className="text-sm text-muted font-sans">
          Sign in to continue coaching, or create a free account.
        </p>
      </div>

      {/* OAuth buttons */}
      <div className="flex flex-col gap-3 mb-6">
        <button
          onClick={handleGoogleLogin}
          disabled={busy}
          className="w-full flex items-center justify-center gap-3 bg-surface border border-border-subtle rounded-xl px-4 py-3 text-sm font-semibold text-foreground hover:border-primary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          {oauthLoading === "google" ? "Connecting…" : "Continue with Google"}
        </button>

        <button
          onClick={handleDiscordLogin}
          disabled={busy}
          className="w-full flex items-center justify-center gap-3 bg-[#5865F2]/10 border border-[#5865F2]/30 rounded-xl px-4 py-3 text-sm font-semibold text-foreground hover:bg-[#5865F2]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#5865F2">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.079.11 18.1.124 18.116a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
          </svg>
          {oauthLoading === "discord" ? "Connecting…" : "Continue with Discord"}
        </button>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-border-subtle" />
        <span className="text-[10px] font-mono text-muted uppercase tracking-widest">
          or email
        </span>
        <div className="flex-1 h-px bg-border-subtle" />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 px-4 py-3 bg-red-500/8 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      {/* Email / password form */}
      <form className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-mono text-muted uppercase tracking-widest">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="producer@example.com"
            className="w-full bg-surface border border-border-subtle rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted/40 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-mono text-muted uppercase tracking-widest">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-surface border border-border-subtle rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted/40 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-2.5 mt-2">
          <button
            onClick={handleLogin}
            disabled={busy || !email || !password}
            className="w-full bg-secondary text-white font-bold text-sm py-3 rounded-full shadow-[0_0_15px_rgba(4,150,255,0.2)] hover:shadow-[0_0_25px_rgba(4,150,255,0.35)] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? "Signing in…" : "Log In"}
          </button>
          <button
            onClick={handleSignUp}
            disabled={busy || !email || !password}
            className="w-full bg-surface border border-border-subtle text-foreground font-semibold text-sm py-3 rounded-full hover:border-primary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Free Account
          </button>
        </div>
      </form>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-border-subtle flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-foreground transition-colors uppercase tracking-widest group"
        >
          <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" />
          Home
        </Link>
        <p className="text-[10px] font-mono text-muted/40 uppercase tracking-widest">
          3 free sessions / month
        </p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  return (
    <div
      className="min-h-screen flex bg-background"
      style={{ backgroundImage: "none" }}
    >
      {/* ── LEFT — Branding panel ─────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col w-[52%] relative overflow-hidden bg-background border-r border-border-subtle p-14">
        {/* Ambient glow — Pearl Aqua */}
        <div
          className="absolute top-[-10%] right-[-15%] w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(166,236,224,0.08) 0%, transparent 65%)",
          }}
        />
        <div
          className="absolute bottom-[-5%] left-[-10%] w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(4,150,255,0.05) 0%, transparent 65%)",
          }}
        />

        {/* Logo */}
        <Link
          href="/"
          className="relative z-10 flex items-center gap-3 group w-fit"
        >
          <div className="w-9 h-9 rounded-lg bg-surface border border-primary/30 flex items-center justify-center font-black font-mono text-sm text-primary shadow-[0_0_10px_rgba(166,236,224,0.2)] group-hover:border-primary/60 transition-colors">
            LT
          </div>
          <span className="text-base font-bold text-foreground font-sans tracking-wide">
            Leetrack
          </span>
        </Link>

        {/* Main headline */}
        <div className="relative z-10 mt-auto mb-auto pt-16">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-6">
            AI Music Production Coach
          </p>
          <h1
            className="font-sans font-extrabold tracking-tight text-foreground leading-[0.92] mb-8"
            style={{ fontSize: "clamp(2.8rem, 4.5vw, 4.5rem)" }}
          >
            Finish your{" "}
            <span className="text-primary">tracks.</span>
            <br />
            For real this time.
          </h1>
          <p className="text-base text-muted font-sans leading-relaxed max-w-sm mb-12">
            Upload your WIP. Get section-by-section coaching in the language of
            your DAW. Check off the list. Finish the track.
          </p>

          {/* Feature bullets */}
          <ul className="flex flex-col gap-3">
            {[
              "Coaching that actually listens to your audio",
              "DAW-specific instructions for FL, Ableton, Logic & more",
              "Completion score tracks your progress session to session",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-muted font-sans leading-relaxed">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Mini waveform decoration at bottom */}
        <div className="relative z-10 mt-auto pt-12">
          <p className="text-[10px] font-mono text-muted/40 uppercase tracking-widest mb-3">
            Example session output
          </p>
          <div className="h-10 w-full flex items-end gap-[2px]">
            {WAVEFORM_BARS.map((height, i) => {
              const isActive = i >= DROP_START && i <= DROP_END;
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-t-[1px] ${
                    isActive ? "bg-primary/60" : "bg-primary/20"
                  }`}
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[10px] font-mono text-muted/40">0:00</span>
            <span className="text-[10px] font-mono text-primary/50">
              Drop 1 — Instrumentation feedback
            </span>
            <span className="text-[10px] font-mono text-muted/40">1:45</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT — Auth form panel ───────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative">
        {/* Mobile-only ambient glow */}
        <div
          className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full pointer-events-none lg:hidden"
          style={{
            background:
              "radial-gradient(circle, rgba(166,236,224,0.06) 0%, transparent 65%)",
          }}
        />

        {/* AuthForm reads useSearchParams — must be inside Suspense */}
        <Suspense fallback={null}>
          <AuthForm />
        </Suspense>
      </div>
    </div>
  );
}
