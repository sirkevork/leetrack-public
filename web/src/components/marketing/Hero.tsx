import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";

interface HeroProps {
  ctaHref: string;
}

// Static waveform bar heights for the product preview card
const WAVEFORM_BARS = [
  18, 28, 42, 55, 65, 72, 80, 85, 78, 68, 55, 40, 35, 45, 58, 75,
  90, 95, 88, 80, 70, 58, 45, 38, 50, 65, 80, 90, 85, 72, 60, 48,
  38, 32, 42, 55, 68, 80, 88, 82, 70, 55, 40, 30,
];

// Which bar indices belong to "Drop 1" (highlighted in primary)
const DROP_1_START = 16;
const DROP_1_END = 28;

export default function Hero({ ctaHref }: HeroProps) {
  return (
    <section className="hero-section relative w-full pt-28 pb-0 px-6 overflow-hidden">
      {/* Ambient glow — top right */}
      <div
        className="hero-glow absolute top-[-15%] right-[-8%] w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(166,236,224,0.10) 0%, transparent 65%)",
        }}
      />
      {/* Ambient glow — bottom left (subtle secondary) */}
      <div
        className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(4,150,255,0.06) 0%, transparent 65%)",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Badge */}
        <div className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 border border-primary/20 rounded-full text-xs font-mono text-primary uppercase tracking-widest mb-10">
          AI Coaching for Music Producers
        </div>

        {/* H1 — left-aligned, massive */}
        <h1
          className="hero-headline font-sans font-extrabold tracking-tight text-foreground leading-[0.9] mb-8 max-w-4xl"
          style={{ fontSize: "clamp(3.5rem, 8vw, 7rem)" }}
        >
          Finish your{" "}
          <span className="text-primary">tracks.</span>
          <br />
          For real this time.
        </h1>

        {/* Sub-copy */}
        <p className="hero-subcopy text-lg md:text-xl text-muted max-w-[520px] leading-relaxed mb-10">
          Turn that 4-month-old WIP into a finished track. Leetrack listens to
          your audio and gives you a specific plan — in the language of your DAW.
        </p>

        {/* CTAs */}
        <div className="hero-ctas flex flex-col sm:flex-row items-start gap-4 mb-16">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-3 bg-secondary text-white font-bold text-base px-8 py-3.5 rounded-full transition-transform hover:scale-105 shadow-[0_0_20px_rgba(4,150,255,0.25)] hover:shadow-[0_0_35px_rgba(4,150,255,0.4)]"
          >
            Analyze My Track Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 border border-border-subtle text-foreground font-medium text-base px-8 py-3.5 rounded-full hover:bg-surface/50 transition-colors"
          >
            See How It Works
          </Link>
        </div>

        {/* Product Preview Card */}
        <div className="hero-preview-card relative max-w-4xl w-full rounded-2xl overflow-hidden border border-primary/15 shadow-[0_0_40px_rgba(166,236,224,0.06)] bg-surface">
          {/* Card header */}
          <div className="px-6 pt-5 pb-3 border-b border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted uppercase tracking-widest">
                Section Overview
              </span>
            </div>
            <span className="text-xs font-mono text-muted/50">
              example output — adapts to your track and DAW
            </span>
          </div>

          {/* Waveform + section pills */}
          <div className="px-6 pt-5 pb-4 border-b border-border-subtle">
            {/* Waveform bars */}
            <div className="h-16 w-full flex items-end gap-[2px] mb-4">
              {WAVEFORM_BARS.map((height, i) => {
                const isActive = i >= DROP_1_START && i <= DROP_1_END;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-[1px] ${
                      isActive ? "bg-primary" : "bg-primary/25"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
            {/* Section pills */}
            <div className="flex flex-wrap gap-2">
              {["INTRO", "VERSE", "BUILD"].map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-muted"
                >
                  {s}
                </span>
              ))}
              <span className="px-3 py-1 bg-primary text-background rounded-full text-xs font-mono font-bold animate-pulse">
                DROP 1
              </span>
              {["BREAKDOWN", "DROP 2", "OUTRO"].map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-muted"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* AI Coaching Output */}
          <div className="px-6 pt-5 pb-6">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-muted uppercase tracking-widest">
                AI Coaching Output
              </span>
              <span className="text-xs font-mono text-muted">
                Drop 1 · 0:32–1:04 · Instrumentation
              </span>
            </div>

            <p className="text-sm text-muted leading-relaxed mb-5 italic border-l-2 border-primary/30 pl-4 mt-3 font-mono">
              &ldquo;Your supersaw lead is carrying the drop alone. Layer a vocal chop
              for the future bass texture. In FL Studio: open Serum → OSC B →
              select Square wave → tune +12st, then blend at 30%.&rdquo;
            </p>

            <div className="space-y-2.5 mb-5">
              <p className="text-xs font-mono text-muted uppercase tracking-widest mb-3">
                What&apos;s Next
              </p>
              <div className="flex items-center gap-3 text-xs text-foreground/80">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Add 8-bar breakdown after Drop 1</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <Circle className="w-4 h-4 shrink-0" />
                <span>Layer vocal chop in both drops</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <Circle className="w-4 h-4 shrink-0" />
                <span>Add snare roll transition before Drop 2</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
              <span className="text-xs font-mono text-muted">FL Studio · Future Bass</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted">Completion</span>
                <span className="text-xl font-extrabold font-mono text-accent">62%</span>
              </div>
            </div>
          </div>

          {/* Fade-out gradient at bottom to suggest more below */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
