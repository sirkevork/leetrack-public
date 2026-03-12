import Link from "next/link";
import InnerPageScrollReveal from "@/components/marketing/InnerPageScrollReveal";
import {
  Upload,
  Settings2,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Music,
  Monitor,
  Tag,
  FileText,
  Layers,
  BarChart3,
  ListChecks,
  RefreshCw,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How Leetrack Works | AI Music Production Coach",
  description:
    "Upload your track, set your context, and get section-by-section coaching from an AI that actually listens to your music.",
  openGraph: {
    title: "How Leetrack Works | AI Music Production Coach",
    description:
      "Upload your track, set your context, and get section-by-section coaching from an AI that actually listens to your music.",
  },
};

const STEPS = [
  {
    number: "01",
    icon: Upload,
    title: "Upload Your Work-in-Progress",
    tagline: "Any stage. Any format. Any genre.",
    color: "text-primary",
    border: "border-primary/30",
    glow: "shadow-[0_0_20px_rgba(166,236,224,0.08)]",
    details: [
      "Upload WAV, MP3, or FLAC — full mix or individual stems",
      "Works at any stage of production: 8-bar loop, half-finished sketch, or nearly done track",
      "Stem groups analyzed separately: drums, bass, melody, vocals",
      "No account setup required to try — start immediately",
    ],
    note: "Leetrack never modifies your audio. It only listens. Your music stays 100% yours.",
  },
  {
    number: "02",
    icon: Settings2,
    title: "Tell Us About Your Track",
    tagline: "Context turns generic advice into specific guidance.",
    color: "text-secondary",
    border: "border-secondary/30",
    glow: "shadow-[0_0_20px_rgba(4,150,255,0.08)]",
    details: [
      "Select your DAW — every coaching instruction uses your DAW's exact terminology",
      "Choose your genre — the AI knows what your genre's arrangement should look like",
      "Describe where you're stuck or what you're going for",
      "BPM and key are auto-detected from your audio (override if needed)",
    ],
    note: "The more context you give, the more specific the coaching. A producer stuck after the first drop gets very different advice than one missing a breakdown.",
  },
  {
    number: "03",
    icon: MessageSquare,
    title: "Get Section-by-Section Coaching",
    tagline: "Feedback that actually listens to your music.",
    color: "text-primary",
    border: "border-primary/30",
    glow: "shadow-[0_0_20px_rgba(166,236,224,0.08)]",
    details: [
      "The AI listens to your actual audio — not just extracted numbers",
      "Feedback organized by section: intro, verse, buildup, drop, breakdown, outro",
      "Six dimensions per section: arrangement, instrumentation, energy, rhythm, harmony, transitions",
      "Every suggestion comes with DAW-specific step-by-step instructions",
    ],
    note: "A completion score from 0–100% shows how close you are to a finished track — and exactly what's missing.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Follow the Plan, Finish the Track",
    tagline: "From coaching session to completed track.",
    color: "text-secondary",
    border: "border-secondary/30",
    glow: "shadow-[0_0_20px_rgba(4,150,255,0.08)]",
    details: [
      "Work through the 'What's Next' checklist in your DAW",
      "Check off completed suggestions as you go",
      "Re-upload your updated version to get fresh coaching on the new state",
      "Watch your completion score rise from session to session",
    ],
    note: "Most producers finish their track in 2–3 Leetrack sessions.",
  },
];

const UNDER_THE_HOOD = [
  { icon: Layers, label: "Stem Separation", desc: "Demucs v4 separates your mix into drums, bass, melody, and vocals for individual analysis." },
  { icon: Music, label: "Deep Music Analysis", desc: "MERT extracts BPM, key, rhythm patterns, tonal features, and harmonic relationships." },
  { icon: Tag, label: "Genre Classification", desc: "Auto-detects your genre and cross-references with your stated intent to spot mismatches." },
  { icon: BarChart3, label: "Structure Detection", desc: "Identifies section boundaries, repetition vs. variation, and arrangement flow." },
  { icon: FileText, label: "Emotion Analysis", desc: "Classifies mood and emotional tone, verifying it matches your stated vibe." },
  { icon: Monitor, label: "DAW Intelligence", desc: "Every coaching output references your specific DAW's terminology, shortcuts, and workflow." },
];

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col w-full relative overflow-hidden" style={{ backgroundImage: "none" }}>
      <InnerPageScrollReveal />
      {/* Ambient glows */}
      <div className="absolute top-0 right-[-10%] w-[500px] h-[500px] bg-primary/6 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-[50%] left-[-10%] w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[110px] pointer-events-none" />

      {/* ── HERO ── */}
      <section className="w-full pt-24 pb-16 md:pt-32 md:pb-20 px-6 flex flex-col items-center text-center reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-6 font-mono reveal-item">
            How It Works
          </p>
          <h1 className="text-4xl md:text-6xl font-sans font-extrabold tracking-tight text-foreground mb-6 leading-[1.1] reveal-item">
            How Leetrack Coaches You{" "}
            <span className="text-primary">
              to Finish Tracks
            </span>
          </h1>
          <p className="text-lg text-muted font-sans leading-relaxed max-w-2xl mx-auto reveal-item">
            Upload your work-in-progress. Tell us where you are stuck. Get an AI coach that actually listens to your music and gives you a specific plan — in the language of your DAW.
          </p>
        </div>
      </section>

      {/* ── 4 STEPS ── */}
      <section className="w-full py-8 px-6 reveal-group">
        <div className="max-w-5xl mx-auto flex flex-col gap-20">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isEven = i % 2 === 0;
            return (
              <div
                key={step.number}
                className={`flex flex-col ${isEven ? "md:flex-row" : "md:flex-row-reverse"} gap-10 md:gap-16 items-center reveal-item`}
              >
                {/* Visual side */}
                <div className="w-full md:w-1/2 flex justify-center">
                  <div className={`w-64 h-64 rounded-3xl bg-surface border ${step.border} ${step.glow} flex flex-col items-center justify-center gap-4 relative`}>
                    <div className={`absolute -top-3 -left-3 w-8 h-8 rounded-full bg-background border ${step.border} text-[11px] font-black font-mono flex items-center justify-center ${step.color}`}>
                      {step.number}
                    </div>
                    <Icon className={`w-16 h-16 ${step.color} opacity-60`} strokeWidth={1.2} />
                    <p className={`text-xs font-bold uppercase tracking-widest font-mono ${step.color}`}>
                      Step {step.number}
                    </p>
                  </div>
                </div>

                {/* Content side */}
                <div className="w-full md:w-1/2 flex flex-col gap-4">
                  <h2 className="text-2xl md:text-3xl font-sans font-bold text-foreground leading-tight">
                    {step.title}
                  </h2>
                  <p className={`text-sm font-semibold font-mono ${step.color}`}>
                    {step.tagline}
                  </p>
                  <ul className="flex flex-col gap-2.5 mt-1">
                    {step.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5 text-sm text-muted font-sans leading-relaxed">
                        <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${step.color === "text-primary" ? "bg-primary" : "bg-secondary"}`} />
                        {detail}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 p-3 rounded-xl bg-surface/50 border border-border-subtle">
                    <p className="text-xs text-muted font-sans leading-relaxed italic">
                      {step.note}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── UNDER THE HOOD ── */}
      <section className="w-full py-24 bg-surface/30 border-y border-border-subtle px-6 mt-16 reveal-group">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 reveal-item">
            <p className="text-xs font-bold uppercase tracking-widest text-primary font-mono mb-3">
              Under the Hood
            </p>
            <h2 className="text-3xl font-sans font-bold text-foreground mb-4">
              What the AI Actually Does
            </h2>
            <p className="text-muted font-sans max-w-xl mx-auto text-sm leading-relaxed">
              Before Qwen2-Audio writes a single coaching note, six specialized models analyze your track in parallel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {UNDER_THE_HOOD.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="p-5 rounded-2xl bg-surface border border-border-subtle flex flex-col gap-3 reveal-item">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-sm font-bold text-foreground font-sans">{label}</h3>
                <p className="text-xs text-muted font-sans leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-muted/60 font-mono mt-8">
            All analysis runs in parallel after upload — genre, BPM, and key appear first while deeper analysis completes.
          </p>
        </div>
      </section>

      {/* ── ITERATIVE LOOP ── */}
      <section className="w-full py-24 px-6 reveal-group">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary font-mono mb-3 reveal-item">
            The Loop
          </p>
          <h2 className="text-3xl font-sans font-bold text-foreground mb-4 reveal-item">
            Session → DAW → Session
          </h2>
          <p className="text-muted font-sans max-w-2xl mx-auto leading-relaxed mb-12 reveal-item">
            Leetrack is designed for iteration. Upload your WIP, get coaching, work in your DAW, re-upload. Your completion score rises with every pass. Most producers finish in two or three sessions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-0">
            {[
              { icon: Upload, label: "Upload WIP" },
              { icon: MessageSquare, label: "Get Coaching" },
              { icon: Monitor, label: "Work in DAW" },
              { icon: ListChecks, label: "Check Off Tasks" },
              { icon: RefreshCw, label: "Re-upload" },
            ].map(({ icon: Icon, label }, idx) => (
              <div key={label} className="flex items-center gap-4 reveal-item">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-surface border border-border-subtle flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-muted">{label}</span>
                </div>
                {idx < 4 && (
                  <ArrowRight className="w-4 h-4 text-muted/30 hidden sm:block shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full py-28 border-t border-border-subtle flex flex-col items-center justify-center text-center px-6 relative overflow-hidden reveal-group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-primary/5 rounded-full blur-[90px] pointer-events-none" />
        <h2 className="text-4xl md:text-5xl font-sans font-bold text-foreground mb-6 tracking-tight relative z-10 reveal-item">
          Ready to finish your next track?
        </h2>
        <p className="text-base text-muted mb-10 font-sans max-w-lg relative z-10 reveal-item">
          Upload your work-in-progress and get section-by-section coaching in under 60 seconds.
        </p>
        <Link
          href="/login"
          className="relative z-10 bg-secondary text-white font-bold text-lg px-10 py-4 rounded-full tracking-wide hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(4,150,255,0.25)] hover:shadow-[0_0_35px_rgba(4,150,255,0.4)] flex items-center gap-3 group reveal-item"
        >
          Start Your Free Session
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
        <p className="mt-6 text-xs text-muted/50 font-mono relative z-10 reveal-item">
          No credit card required &nbsp;·&nbsp; 3 free sessions / month
        </p>
      </section>
    </div>
  );
}
