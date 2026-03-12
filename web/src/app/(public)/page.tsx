import { createClient } from "@/utils/supabase/server";
import Hero from "@/components/marketing/Hero";
import DawLogoStrip from "@/components/marketing/DawLogoStrip";
import HowItWorks from "@/components/marketing/HowItWorks";
import FeatureShowcase from "@/components/marketing/FeatureShowcase";
import SocialProof from "@/components/marketing/SocialProof";
import PricingTeaser from "@/components/marketing/PricingTeaser";
import FinalCTA from "@/components/marketing/FinalCTA";
import LandingAnimations from "@/components/marketing/LandingAnimations";
import FloatingCTAPill from "@/components/marketing/FloatingCTAPill";
import CountUp from "@/components/ui/CountUp";
import { Music, ListChecks, Monitor, Library } from "lucide-react";

export const metadata = {
  title: "Leetrack | Finish Your Tracks with AI Coaching",
  description:
    "Stop accumulating unfinished tracks. Leetrack listens to your work-in-progress and gives you actionable, DAW-specific coaching to help you finish it.",
  openGraph: {
    title: "Leetrack | Finish Your Tracks with AI Coaching",
    description:
      "Stop accumulating unfinished tracks. Leetrack listens to your work-in-progress and gives you actionable, DAW-specific coaching to help you finish it.",
  },
};

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ctaHref = user ? "/app/new" : "/login";

  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      {/* GSAP scroll animations — renders nothing, only side effects */}
      <LandingAnimations />
      {/* Floating bottom-right CTA pill — appears after hero scrolls out */}
      <FloatingCTAPill href={ctaHref} />

      {/* Ambient background glow — page level */}
      <div
        className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(166,236,224,0.06) 0%, transparent 65%)",
        }}
      />

      {/* ── HERO ────────────────────────────────────────────────── */}
      <Hero ctaHref={ctaHref} />

      {/* ── DAW LOGO STRIP ──────────────────────────────────────── */}
      <DawLogoStrip />

      {/* ── HOW IT WORKS ────────────────────────────────────────── */}
      <HowItWorks />

      {/* ── FEATURE SHOWCASE ────────────────────────────────────── */}
      <section className="w-full bg-surface/20 border-y border-border-subtle">
        <FeatureShowcase />
      </section>

      {/* ── FEATURE GRID ────────────────────────────────────────── */}
      <section className="feature-grid-section w-full py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4">
            All Features
          </p>
          <h2
            className="font-sans font-extrabold tracking-tight text-foreground mb-14"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Built for producers who want to finish.
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Music,
                title: "Arrangement Coach",
                description:
                  "Analyzes your track structure. Identifies missing sections and tells you exactly what your drop needs.",
              },
              {
                icon: ListChecks,
                title: "\"What's Next\" Suggestions",
                description:
                  "Stuck after 8 bars? Get 3–5 concrete, specific next steps for your exact track — prioritized by impact.",
              },
              {
                icon: Monitor,
                title: "DAW-Native Guidance",
                description:
                  "Every suggestion includes step-by-step instructions for your DAW. FL Studio, Ableton, Logic, and more.",
              },
              {
                icon: Library,
                title: "Genre Intelligence",
                description:
                  "The AI knows what your genre expects. Arrangement templates and convention checks for 50+ genres.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="feature-grid-card p-6 rounded-2xl bg-surface border border-border-subtle hover:border-primary/25 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-5 h-5 text-primary" strokeWidth={2} />
                </div>
                <h3 className="text-base font-bold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EMOTIONAL HOOK ──────────────────────────────────────── */}
      <section className="w-full py-32 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2
            className="font-sans font-bold text-muted leading-tight tracking-tight mb-6"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          >
            The average producer has{" "}
            <span className="text-foreground">
              <span className="inline-block px-4 py-1 bg-surface border border-border-subtle rounded text-primary mx-2">
                <CountUp target={140} />
              </span>
              unfinished projects.
            </span>
          </h2>
          <p className="text-base text-muted mb-2 font-semibold">
            It&apos;s not a talent problem. It&apos;s a direction problem.
          </p>
          <div className="w-16 h-px bg-border-subtle mx-auto my-8" />
          <p
            className="text-muted leading-relaxed max-w-3xl mx-auto"
            style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)" }}
          >
            It is not a lack of talent. It is the lack of a knowledgeable producer
            friend who can actually hear your track and tell you what it needs.
            Leetrack is that friend — available at 3am, never sugarcoating, always
            specific.
          </p>
        </div>
      </section>

      {/* ── SOCIAL PROOF ────────────────────────────────────────── */}
      <SocialProof />

      {/* ── PRICING ─────────────────────────────────────────────── */}
      <section className="w-full bg-surface/20 border-t border-border-subtle">
        <PricingTeaser />
      </section>

      {/* ── FINAL CTA ───────────────────────────────────────────── */}
      <FinalCTA ctaHref={ctaHref} />
    </div>
  );
}
