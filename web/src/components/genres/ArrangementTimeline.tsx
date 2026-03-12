import type { ArrangementSection } from "@/data/genres";

interface ArrangementTimelineProps {
  sections: ArrangementSection[];
}

// Colour map for common section names — makes the timeline instantly readable.
// Falls back to a neutral colour for unrecognised section names.
const SECTION_COLORS: Record<string, string> = {
  Intro: "bg-primary/30 border-primary/50",
  Verse: "bg-secondary/30 border-secondary/50",
  "Verse 1": "bg-secondary/30 border-secondary/50",
  "Verse 2": "bg-secondary/40 border-secondary/60",
  Chorus: "bg-yellow-400/30 border-yellow-400/50",
  "Chorus 1": "bg-yellow-400/30 border-yellow-400/50",
  "Chorus 2": "bg-yellow-400/40 border-yellow-400/60",
  Drop: "bg-red-400/30 border-red-400/50",
  "Drop 1": "bg-red-400/30 border-red-400/50",
  "Drop 2": "bg-red-400/40 border-red-400/60",
  Build: "bg-orange-400/30 border-orange-400/50",
  "Build 2": "bg-orange-400/40 border-orange-400/60",
  Buildup: "bg-orange-400/30 border-orange-400/50",
  "Pre-Drop Buildup": "bg-orange-400/30 border-orange-400/50",
  "Pre-Chorus": "bg-orange-400/20 border-orange-400/40",
  "Pre-Chorus 2": "bg-orange-400/30 border-orange-400/50",
  Breakdown: "bg-blue-400/30 border-blue-400/50",
  "Second Breakdown": "bg-blue-400/40 border-blue-400/60",
  Bridge: "bg-purple-400/30 border-purple-400/50",
  Outro: "bg-muted/20 border-muted/40",
  "Outro/Vamp": "bg-muted/20 border-muted/40",
  "Outro Chorus": "bg-yellow-400/20 border-yellow-400/40",
  Opening: "bg-primary/20 border-primary/40",
  Development: "bg-secondary/20 border-secondary/40",
  Peak: "bg-red-400/20 border-red-400/40",
  Recession: "bg-blue-400/20 border-blue-400/40",
  Ending: "bg-muted/20 border-muted/40",
  "Hook/Chorus": "bg-yellow-400/30 border-yellow-400/50",
  "Main Section": "bg-primary/20 border-primary/40",
  "Main Section 2": "bg-primary/25 border-primary/45",
  "Main Loop": "bg-secondary/20 border-secondary/40",
  Variation: "bg-secondary/15 border-secondary/35",
  Return: "bg-primary/15 border-primary/35",
  "Re-Build": "bg-orange-400/20 border-orange-400/40",
  "Verse Section": "bg-secondary/30 border-secondary/50",
  Default: "bg-surface/60 border-border-subtle",
};

export default function ArrangementTimeline({ sections }: ArrangementTimelineProps) {
  const totalBars = sections.reduce((sum, s) => sum + s.bars, 0);

  return (
    <div>
      {/* Visual proportional bar — horizontally scrollable on mobile so narrow
          sections are never squashed to illegibility. Each block uses a minWidth
          so it remains tappable on touch screens. */}
      <div className="overflow-x-auto mb-4">
        <div className="flex gap-0.5 rounded-xl overflow-hidden h-8" style={{ minWidth: "480px" }}>
          {sections.map((section, i) => {
            const widthPct = (section.bars / totalBars) * 100;
            const colorClass = SECTION_COLORS[section.name] ?? SECTION_COLORS.Default;
            return (
              <div
                key={i}
                className={`border ${colorClass} flex items-center justify-center overflow-hidden`}
                style={{ width: `${widthPct}%`, minWidth: "40px" }}
                title={`${section.name}: ${section.bars} bars`}
              >
                {widthPct > 6 && (
                  <span className="font-mono text-[7px] text-foreground/60 truncate px-1">
                    {section.name}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Section detail rows with description and elements */}
      <div className="space-y-2">
        {sections.map((section, i) => {
          const colorClass = SECTION_COLORS[section.name] ?? SECTION_COLORS.Default;
          return (
            <div
              key={i}
              className="flex items-start gap-3 bg-surface/30 rounded-xl p-3 animate-slide-in-right"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* Colour dot matches the bar colour above */}
              <div
                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 border ${colorClass} opacity-80`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-sans font-bold text-foreground text-xs">
                    {section.name}
                  </p>
                  <span className="font-mono text-[9px] text-muted">
                    {section.bars} bars
                  </span>
                </div>
                <p className="font-sans text-xs text-muted leading-relaxed">
                  {section.description}
                </p>
                {section.elements && section.elements.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {section.elements.map((el, j) => (
                      <span
                        key={j}
                        className="px-1.5 py-0.5 rounded bg-background/60 border border-border-subtle/50 font-mono text-[8px] text-muted"
                      >
                        {el}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
