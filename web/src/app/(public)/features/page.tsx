import Link from "next/link";
import InnerPageScrollReveal from "@/components/marketing/InnerPageScrollReveal";
import {
  ArrowRight,
  Music,
  Drum,
  TrendingUp,
  ListChecks,
  Layers,
  Monitor,
  Gauge,
  BarChart3,
  History,
  Repeat2,
  Trophy,
  Library,
  Activity,
  BookOpen,
  Timer,
  Shuffle,
  MessageSquare,
  Camera,
  FileDown,
  Scissors,
  Tag,
  FileText,
  Smile,
  Waves,
  GitBranch,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features | Leetrack AI Music Coach",
  description:
    "Arrangement coaching, DAW-specific instructions, completion scoring, genre intelligence, and more. Everything you need to finish your tracks.",
  openGraph: {
    title: "Features | Leetrack AI Music Coach",
    description:
      "Arrangement coaching, DAW-specific instructions, completion scoring, genre intelligence, and more. Everything you need to finish your tracks.",
  },
};

type FeatureItem = {
  icon: React.ElementType;
  title: string;
  description: string;
  badge?: string;
};

type FeatureCategory = {
  id: string;
  label: string;
  tagline: string;
  color: "primary" | "secondary";
  features: FeatureItem[];
};

const CATEGORIES: FeatureCategory[] = [
  {
    id: "coaching",
    label: "AI Coaching Engine",
    tagline: "The core of Leetrack. Every feature here directly coaches the producer toward a finished track.",
    color: "primary",
    features: [
      {
        icon: Music,
        title: "Arrangement Coach",
        description:
          "Analyzes your track's structure and identifies missing or underdeveloped sections. Know exactly what your drop needs and how long each section should be for your genre.",
      },
      {
        icon: Layers,
        title: "Instrument Fit Analysis",
        description:
          "Evaluates whether your instruments match genre conventions. If your future bass track is missing vocal chops, or your trap beat needs darker 808s, the AI tells you specifically why and what to add.",
      },
      {
        icon: Drum,
        title: "Drum Pattern Coach",
        description:
          "Checks drum patterns against genre expectations. Straight hi-hats in trap, swing in deep house, syncopation in Afrobeats — the AI knows the difference and tells you exactly what to change.",
      },
      {
        icon: TrendingUp,
        title: "Energy Curve Mapping",
        description:
          "Visualizes the energy flow of your track across time. Spots flat spots, missing tension, and transitions that don't land — with timestamped notes for every flat section.",
        badge: "Phase 2",
      },
      {
        icon: ListChecks,
        title: "What's Next Suggestions",
        description:
          "3–5 concrete, prioritized next steps whenever you're stuck. Not 'make it more interesting' — specific actions like 'add a counter-melody in bars 17–24 using a pluck synth in the high register.'",
      },
      {
        icon: GitBranch,
        title: "Section-by-Section Breakdown",
        description:
          "Timestamped feedback for every detected section. Each section card covers all six coaching dimensions: arrangement, instrumentation, energy, rhythm, melody/harmony, and transitions.",
      },
      {
        icon: Monitor,
        title: "DAW-Specific Instructions",
        description:
          "Every coaching output references your specific DAW. FL Studio, Ableton, Logic, Studio One, Bitwig, Pro Tools, Cubase, Reaper, and GarageBand all use their own terminology, shortcuts, and workflow.",
      },
      {
        icon: Gauge,
        title: "Completion Score",
        description:
          "A 0–100% score based on arrangement fullness, section variety, instrument coverage, and energy flow. Watch your track progress from 45% to 89% across sessions — a genuine, motivating metric.",
        badge: "Phase 2",
      },
    ],
  },
  {
    id: "development",
    label: "Producer Development",
    tagline: "Long-term coaching that tracks your patterns, builds your skills, and keeps you moving forward.",
    color: "secondary",
    features: [
      {
        icon: History,
        title: "Track History Dashboard",
        description:
          "All your uploaded tracks, completion scores over time, and coaching history in one view. Visualize patterns across projects to understand how you work.",
        badge: "Phase 3",
      },
      {
        icon: Repeat2,
        title: "Recurring Pattern Detection",
        description:
          "The AI identifies habits across your tracks. 'In 4 of your last 5 tracks, you spent the most time on drum sound selection in the first 8 bars.' Self-awareness you can act on.",
        badge: "Phase 3",
      },
      {
        icon: Trophy,
        title: "Weekly Challenges",
        description:
          "Prompted challenges like 'Finish a track in under 2 hours using only 5 instruments.' Gamified with streaks and badges. Makes finishing feel like a skill, not a struggle.",
        badge: "Phase 3",
      },
      {
        icon: Library,
        title: "Genre Knowledge Base",
        description:
          "Interactive guides for 50+ genres: arrangement conventions, must-have instruments, BPM ranges, common mistakes, and reference structures. The genre library every producer wishes they had.",
        badge: "Phase 2",
      },
      {
        icon: Activity,
        title: "Skill Progression Map",
        description:
          "Radar chart across categories: arrangement, sound selection, transitions, energy flow, and completion rate. See exactly which areas have improved and which to focus on next.",
        badge: "Phase 3",
      },
      {
        icon: BookOpen,
        title: "Learning Modules",
        description:
          "Short lessons triggered by coaching patterns. Struggle with transitions? A mini-module on transition techniques appears in your next session, contextual to your specific genre.",
        badge: "Phase 3",
      },
    ],
  },
  {
    id: "workflow",
    label: "Workflow Tools",
    tagline: "Features that prevent perfectionism loops and keep your sessions productive.",
    color: "primary",
    features: [
      {
        icon: Timer,
        title: "Session Timer & Goals",
        description:
          "Set a goal for each session ('Finish chorus arrangement in 45 mins'). The AI checks in at intervals. Prevents perfectionism spirals by making every session goal-directed.",
        badge: "Phase 2",
      },
      {
        icon: Shuffle,
        title: "Track Triage System",
        description:
          "Upload multiple unfinished tracks. The AI ranks them by completion potential — which one to finish first based on how close each is to done.",
        badge: "Phase 2",
      },
      {
        icon: MessageSquare,
        title: "Quick Coaching Chat",
        description:
          "Text-only coaching without audio upload. For quick questions about theory, genre conventions, or technique. Always has full context of your track, DAW, genre, and previous feedback.",
      },
      {
        icon: Camera,
        title: "Progress Snapshots",
        description:
          "Save the state of a track at any point. Re-upload later to see how feedback was applied and get updated coaching on what changed. Track your own progress objectively.",
        badge: "Phase 2",
      },
      {
        icon: FileDown,
        title: "Export Coaching Notes",
        description:
          "Export feedback as a structured checklist (PDF or Markdown) to follow in your DAW session. Everything you need, separated from the screen, ready to act on.",
        badge: "Phase 2",
      },
    ],
  },
  {
    id: "intelligence",
    label: "Audio Intelligence",
    tagline: "The analysis layer that powers all coaching — six specialized models working in parallel.",
    color: "secondary",
    features: [
      {
        icon: Scissors,
        title: "Stem Separation",
        description:
          "Demucs v4 separates your full mix into drums, bass, vocals, and other. Each stem is analyzed individually for more accurate instrument-level feedback.",
      },
      {
        icon: Tag,
        title: "Genre Classification",
        description:
          "Auto-detects your genre from the audio. Cross-references with your stated genre to identify mismatches — if your 'future bass' track classifies as melodic dubstep, the coaching adapts.",
      },
      {
        icon: Waves,
        title: "Instrument Detection",
        description:
          "Identifies which instruments are actually present in your audio. Critical for the Instrument Fit Analysis — if your genre needs a Rhodes and you don't have one, it gets flagged.",
      },
      {
        icon: BarChart3,
        title: "Structure Detection",
        description:
          "Detects section boundaries using spectral change analysis. Identifies repetition vs. variation across sections and builds the timestamped section map for coaching.",
      },
      {
        icon: Smile,
        title: "Mood & Emotion Analysis",
        description:
          "Classifies the emotional tone of your track (valence, arousal, categorical mood). Verifies it matches your stated intent — if you said 'dark and aggressive' but the track reads as 'melancholic and calm,' the AI flags the gap.",
      },
      {
        icon: FileText,
        title: "Harmonic Analysis",
        description:
          "Detects key, chord progressions, and scale adherence. Flags out-of-scale notes, tense chord voicings, and harmonic elements that work against your intended mood.",
      },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      <InnerPageScrollReveal />
      {/* Ambient glows */}
      <div className="absolute top-0 left-[-5%] w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-[60%] right-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[110px] pointer-events-none" />

      {/* ── HERO ── */}
      <section className="w-full pt-24 pb-16 md:pt-32 md:pb-20 px-6 flex flex-col items-center text-center reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-6 font-mono reveal-item">
            Features
          </p>
          <h1 className="text-4xl md:text-6xl font-sans font-extrabold tracking-tight text-foreground mb-6 leading-[1.1] reveal-item">
            Everything You Need{" "}
            <span className="text-primary">
              to Finish Your Tracks
            </span>
          </h1>
          <p className="text-lg text-muted font-sans leading-relaxed max-w-2xl mx-auto reveal-item">
            Four categories of features, all pointing at one goal: moving your track from unfinished to done.
          </p>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      {CATEGORIES.map((cat, catIdx) => (
        <section
          key={cat.id}
          id={cat.id}
          className={`w-full py-20 px-6 reveal-group ${catIdx % 2 !== 0 ? "bg-surface/30 border-y border-border-subtle" : ""}`}
        >
          <div className="max-w-6xl mx-auto">
            {/* Category header */}
            <div className="mb-12 reveal-item">
              <p className={`text-xs font-bold uppercase tracking-widest font-mono mb-3 ${cat.color === "primary" ? "text-primary" : "text-secondary"}`}>
                {cat.label}
              </p>
              <p className="text-muted font-sans text-sm max-w-xl leading-relaxed">
                {cat.tagline}
              </p>
            </div>

            {/* Features grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {cat.features.map(({ icon: Icon, title, description, badge }) => (
                <div
                  key={title}
                  className={`p-6 rounded-2xl bg-surface border border-border-subtle flex flex-col gap-4 hover:border-${cat.color === "primary" ? "primary" : "secondary"}/30 transition-colors duration-300 group relative reveal-item`}
                >
                  {badge && (
                    <span className="absolute top-4 right-4 text-[9px] font-bold font-mono uppercase tracking-widest text-muted/50 border border-border-subtle rounded px-1.5 py-0.5">
                      {badge}
                    </span>
                  )}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.color === "primary" ? "bg-primary/10" : "bg-secondary/10"} group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-5 h-5 ${cat.color === "primary" ? "text-primary" : "text-secondary"}`} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground font-sans mb-2">{title}</h3>
                    <p className="text-xs text-muted font-sans leading-relaxed">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* ── PRINCIPLE CALLOUT ── */}
      <section className="w-full py-24 px-6 reveal-group">
        <div className="max-w-4xl mx-auto">
          <div className="p-8 md:p-12 rounded-3xl bg-surface border border-border-subtle relative overflow-hidden reveal-item">
            <div className="absolute inset-0 bg-primary/3 pointer-events-none" />
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-widest text-primary font-mono mb-4">
                The Guiding Principle
              </p>
              <h2 className="text-2xl md:text-3xl font-sans font-bold text-foreground mb-4 leading-snug">
                Coach, Never Generate
              </h2>
              <p className="text-muted font-sans leading-relaxed max-w-2xl">
                Leetrack never generates audio, auto-mixes, or modifies your music in any way. All output is coaching: suggestions, instructions, feedback, analysis. Your creative credit stays 100% with you. That's not a limitation — it's the entire philosophy.
              </p>
              <p className="text-muted font-sans leading-relaxed max-w-2xl mt-4">
                You came to Leetrack because you're stuck creatively, not because your EQ is wrong. Every feature is built around that distinction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full py-24 border-t border-border-subtle flex flex-col items-center justify-center text-center px-6 relative overflow-hidden reveal-group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-[90px] pointer-events-none" />
        <h2 className="text-3xl md:text-4xl font-sans font-bold text-foreground mb-5 tracking-tight relative z-10 reveal-item">
          Start coaching for free
        </h2>
        <p className="text-muted font-sans max-w-md mb-10 relative z-10 reveal-item">
          3 sessions per month, no credit card required.
        </p>
        <Link
          href="/login"
          className="relative z-10 bg-secondary text-white font-bold text-lg px-10 py-4 rounded-full tracking-wide hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(4,150,255,0.25)] hover:shadow-[0_0_35px_rgba(4,150,255,0.4)] flex items-center gap-3 group reveal-item"
        >
          Create Free Account
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </section>
    </div>
  );
}
