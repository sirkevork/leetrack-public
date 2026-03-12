import { CheckCircle2, Circle } from "lucide-react";
import CountUp from "@/components/ui/CountUp";

// Static waveform bar heights for the showcase
const BARS = [
  22, 35, 50, 65, 78, 88, 92, 88, 78, 65, 50, 38, 30, 40, 55, 72,
  85, 90, 82, 70, 55, 42, 35, 48, 62, 76, 88, 92, 85, 72, 58, 44,
  35, 28, 38, 52, 65, 78, 85, 80, 66, 52, 38, 28,
];

const DROP1_START = 15;
const DROP1_END = 27;

export default function FeatureShowcase() {
  return (
    <section className="feature-showcase-section w-full py-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Eyebrow */}
        <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4">
          The Coaching Engine
        </p>

        {/* Section heading */}
        <h2
          className="feature-showcase-heading font-sans font-extrabold tracking-tight text-foreground mb-12"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
        >
          Your track. Section by section.
        </h2>

        {/* Large feature card */}
        <div className="feature-card overflow-hidden bg-surface border border-border-subtle rounded-3xl p-8 md:p-12 mb-6 hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(166,236,224,0.08)] transition-transform duration-300">
          <h3 className="text-2xl font-bold text-foreground mb-8">
            Section-by-Section Coaching
          </h3>

          {/* Inner content wrapped for parallax effect */}
          <div className="feature-card-inner">

          {/* Mock waveform area */}
          <div className="bg-background rounded-2xl p-6 mb-5 border border-border-subtle">
            {/* Waveform bars */}
            <div className="h-20 w-full flex items-end gap-[2px] mb-4">
              {BARS.map((height, i) => {
                const isActive = i >= DROP1_START && i <= DROP1_END;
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
              {["INTRO", "VERSE"].map((s) => (
                <span key={s} className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-muted">
                  {s}
                </span>
              ))}
              <span className="px-3 py-1 bg-primary text-background rounded-full text-xs font-mono font-bold">
                DROP 1
              </span>
              {["BREAKDOWN", "DROP 2", "OUTRO"].map((s) => (
                <span key={s} className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-muted">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Feedback card */}
          <div className="bg-background rounded-2xl p-6 border border-border-subtle">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-sm font-semibold text-primary">
                  Arrangement · Drop 1
                </span>
                <span className="text-xs font-mono text-muted ml-3">0:32–1:04</span>
              </div>
              <span className="text-xs text-muted font-mono">★★★☆☆</span>
            </div>

            <p className="text-sm text-muted leading-relaxed italic font-mono border-l-2 border-primary/30 pl-4 mb-5">
              &ldquo;Your drop hits at 0:45 but there&apos;s no buildup. Add a riser and
              filter sweep from bar 12. In FL Studio, automate Fruity Filter
              cutoff from 20% to 80% over 8 bars — right-click the knob, Create
              automation clip.&rdquo;
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center gap-3 text-xs text-foreground/80">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Add 8-bar breakdown after Drop 1 — strip to pad + piano</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <Circle className="w-4 h-4 shrink-0" />
                <span>Layer a vocal chop with the lead synth in both drops</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted">
                <Circle className="w-4 h-4 shrink-0" />
                <span>Add snare roll transition before Drop 2</span>
              </div>
            </div>
          </div>

          </div>{/* end feature-card-inner */}
        </div>

        {/* Two smaller cards */}
        <div className="feature-small-cards grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Completion Score */}
          <div className="feature-small-card bg-surface border border-border-subtle rounded-2xl p-8 hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(166,236,224,0.08)] transition-transform duration-300">
            <h4 className="text-xs font-mono text-muted uppercase tracking-widest mb-6">
              Completion Score
            </h4>
            <div className="flex items-center gap-8">
              {/* Arc gauge */}
              <div className="relative w-32 h-32 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="10"
                    className="text-white/5"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    fill="none"
                    stroke="#f4d35e"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52 * 0.62} ${2 * Math.PI * 52 * 0.38}`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-sans text-3xl font-extrabold text-accent">
                  <CountUp target={62} suffix="%" />
                </span>
              </div>
              <div>
                <p className="text-foreground font-semibold mb-2">
                  Track your progress
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  A 0–100% score based on arrangement fullness, section variety,
                  and energy flow. Know exactly what&apos;s missing.
                </p>
              </div>
            </div>
          </div>

          {/* Energy Curve */}
          <div className="feature-small-card bg-surface border border-border-subtle rounded-2xl p-8 hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(166,236,224,0.08)] transition-transform duration-300">
            <h4 className="text-xs font-mono text-muted uppercase tracking-widest mb-6">
              Energy Curve Mapping
            </h4>
            <div className="h-28 w-full mb-4">
              <svg
                className="w-full h-full"
                viewBox="0 0 400 100"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient
                    id="energyGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#a6ece0" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#a6ece0" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,80 Q40,88 80,58 T160,42 T240,68 T320,30 T400,18 L400,100 L0,100 Z"
                  fill="url(#energyGrad)"
                />
                <path
                  d="M0,80 Q40,88 80,58 T160,42 T240,68 T320,30 T400,18"
                  fill="none"
                  stroke="#a6ece0"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Visualize where your track&apos;s energy drops. Spot flat spots, missing
              tension, and transitions that need work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
