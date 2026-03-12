import Link from "next/link";
import { ArrowRight, Heart, Mic2, Target } from "lucide-react";
import InnerPageScrollReveal from "@/components/marketing/InnerPageScrollReveal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Leetrack | Our Story & Mission",
  description:
    "Built by a producer who was tired of unfinished tracks. Leetrack is the AI coach that helps you finish your best work.",
  openGraph: {
    title: "About Leetrack | Our Story & Mission",
    description:
      "Built by a producer who was tired of unfinished tracks. Leetrack is the AI coach that helps you finish your best work.",
  },
};

const PRINCIPLES = [
  {
    icon: Mic2,
    title: "Coach, Never Generate",
    description:
      "Leetrack never generates audio, auto-mixes, or modifies your music in any way. All output is coaching: suggestions, instructions, feedback, analysis. Your creative credit stays 100% with you. This isn't a technical limitation — it's a philosophical position. When you finish a track with Leetrack, you finished that track.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Heart,
    title: "Musical First, Technical Second",
    description:
      "Primary feedback is always musical: arrangement, instrumentation, energy flow, genre fit, melody, harmony. Technical feedback (frequency balance, loudness, stereo width) is secondary and only surfaces when it directly impacts a musical decision. You came here because you're stuck creatively, not because your EQ is wrong.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    icon: Target,
    title: "Finish-Oriented",
    description:
      "Every feature exists to move a track from unfinished to finished. We actively discourage perfectionism loops. The session timer, the completion score, the 'What's Next' queue — everything points toward one outcome: did the producer finish the track? That's the only metric that matters.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      <InnerPageScrollReveal />
      {/* Ambient glows */}
      <div className="absolute top-[10%] right-[-5%] w-[450px] h-[450px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[55%] left-[-5%] w-[400px] h-[400px] bg-secondary/4 rounded-full blur-[110px] pointer-events-none" />

      {/* ── HERO ── */}
      <section className="w-full pt-24 pb-16 md:pt-32 md:pb-20 px-6 flex flex-col items-center text-center reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-6 font-mono reveal-item">
            About
          </p>
          <h1 className="text-4xl md:text-6xl font-sans font-extrabold tracking-tight text-foreground mb-6 leading-[1.1] reveal-item">
            Built by a Producer,{" "}
            <span className="text-primary">
              for Producers
            </span>
          </h1>
          <p className="text-lg text-muted font-sans leading-relaxed max-w-2xl mx-auto reveal-item">
            Leetrack started as a personal problem. It turned into the coaching tool every bedroom producer deserves but couldn't access.
          </p>
        </div>
      </section>

      {/* ── THE STORY ── */}
      <section className="w-full py-16 px-6 reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary font-mono mb-8 reveal-item">
            The Story
          </p>

          <div className="flex flex-col gap-6 text-muted font-sans leading-relaxed text-base">
            <p className="reveal-item">
              Like most producers, I had a folder full of unfinished tracks. Hundreds of them. Eight-bar loops that sounded incredible but never went anywhere. Half-built drops that lost steam after the first chorus. Arrangements that stalled because I didn't know what the next section should be.
            </p>
            <p className="reveal-item">
              The problem wasn't talent. The problem was direction. When you're inside a track — when you've been staring at the same 16 bars for three hours — you lose the ability to see it clearly. You need someone outside it to tell you what it actually needs.
            </p>
            <p className="reveal-item">
              A few producers I know have producer friends — experienced people who can listen to a WIP and say 'your breakdown needs to be 8 bars longer, strip it to just the pad and piano, and add a new melodic element before the second drop.' Specific. Actionable. In the language of the DAW.
            </p>
            <p className="text-foreground font-medium reveal-item">
              Most producers don't have that. They have forums, subreddits, friends who say 'sounds good bro', and mastering services that fix a track that doesn't exist yet.
            </p>
            <p className="reveal-item">
              I spent months trying to fill that gap — with ChatGPT (can't hear audio), with mixing feedback tools (wrong problem), with professional mentorship (expensive and slow). Nothing solved the core issue: I needed someone to actually listen to my specific track and tell me exactly what it needed to become finished.
            </p>
            <p className="reveal-item">
              That's why Leetrack exists. Not to mix your tracks. Not to master them. Not to generate new parts for you. To coach you — specifically, contextually, in the language of your DAW — until the track is done.
            </p>
          </div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="w-full py-20 bg-surface/30 border-y border-border-subtle px-6 reveal-group">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary font-mono mb-6 reveal-item">
            Mission
          </p>
          <blockquote className="text-2xl md:text-3xl font-sans font-bold text-foreground leading-snug reveal-item">
            "Leetrack exists to help music producers finish their tracks by providing AI coaching that actually listens to their music and gives specific, actionable, DAW-native guidance."
          </blockquote>
          <div className="w-12 h-0.5 bg-primary/40 mx-auto mt-8 reveal-item" />
        </div>
      </section>

      {/* ── PHILOSOPHY ── */}
      <section className="w-full py-24 px-6 reveal-group">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 reveal-item">
            <p className="text-xs font-bold uppercase tracking-widest text-secondary font-mono mb-3">
              Core Philosophy
            </p>
            <h2 className="text-3xl font-sans font-bold text-foreground">
              Three Principles That Guide Everything
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRINCIPLES.map(({ icon: Icon, title, description, color, bg }) => (
              <div key={title} className="p-8 rounded-2xl bg-surface border border-border-subtle flex flex-col gap-5 reveal-item">
                <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-lg font-bold font-sans text-foreground">{title}</h3>
                <p className="text-sm text-muted font-sans leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE PROBLEM ── */}
      <section className="w-full py-20 bg-surface/20 border-y border-border-subtle px-6 reveal-group">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12 reveal-item">
            <p className="text-xs font-bold uppercase tracking-widest text-primary font-mono mb-3">
              The Problem We're Solving
            </p>
            <h2 className="text-3xl font-sans font-bold text-foreground mb-4">
              The average producer has 140 unfinished tracks.
            </h2>
            <p className="text-muted font-sans text-sm max-w-xl mx-auto">
              It's not a talent problem. These are the specific pain points Leetrack addresses.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Perfectionism paralysis", desc: "Endless tweaking instead of progressing to the next section." },
              { label: "No creative direction", desc: "Great 8-bar loop, no idea where to take it from here." },
              { label: "Mixing too early", desc: "Hours on EQ before the arrangement even exists." },
              { label: "Sound selection overwhelm", desc: "Decision fatigue from too many presets and samples." },
              { label: "No affordable feedback", desc: "Friends sugarcoat. Professionals are expensive and slow." },
              { label: "Loss of initial vision", desc: "Returning to a WIP days later with no memory of the intent." },
              { label: "Genre knowledge gaps", desc: "Not knowing what instruments, arrangements, or patterns a genre expects." },
            ].map(({ label, desc }) => (
              <div key={label} className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-border-subtle reveal-item">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-foreground font-sans">{label}</p>
                  <p className="text-xs text-muted font-sans mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section className="w-full py-24 px-6 reveal-group">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary font-mono mb-6 reveal-item">
            The Team
          </p>
          <h2 className="text-3xl font-sans font-bold text-foreground mb-8 reveal-item">
            Currently a tight crew
          </h2>

          <div className="inline-flex flex-col items-center gap-4 p-8 rounded-2xl bg-surface border border-border-subtle reveal-item">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <span className="text-2xl font-black font-sans text-primary">K</span>
            </div>
            <div>
              <p className="text-base font-bold text-foreground font-sans">Kev</p>
              <p className="text-xs text-muted font-mono mt-1">Founder · Producer · Builder</p>
            </div>
            <p className="text-sm text-muted font-sans leading-relaxed max-w-sm text-center">
              Bedroom producer for 10+ years. Built Leetrack because the tool I needed didn't exist.
            </p>
          </div>

          <p className="text-sm text-muted font-sans mt-8 max-w-lg mx-auto reveal-item">
            We're a small, focused team building something that actually matters to producers. If you want to follow along or get involved, reach out.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full py-24 border-t border-border-subtle flex flex-col items-center justify-center text-center px-6 relative overflow-hidden reveal-group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[90px] pointer-events-none" />
        <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-5 tracking-tight relative z-10 reveal-item">
          Join the producers who are finishing tracks
        </h2>
        <p className="text-muted font-sans max-w-md mb-10 relative z-10 reveal-item">
          3 free sessions per month. No credit card required.
        </p>
        <Link
          href="/login"
          className="relative z-10 bg-secondary text-white font-bold text-lg px-10 py-4 rounded-full tracking-wide hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(4,150,255,0.25)] hover:shadow-[0_0_35px_rgba(4,150,255,0.4)] flex items-center gap-3 group reveal-item"
        >
          Start For Free
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>
    </div>
  );
}
