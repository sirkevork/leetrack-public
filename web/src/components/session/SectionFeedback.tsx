"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  LayoutList,
  Guitar,
  Zap,
  Drum,
  Music,
  ArrowRight,
} from "lucide-react";

interface SectionData {
  name: string;
  timestamp_start: string;
  timestamp_end: string;
  arrangement?: string;
  instrumentation?: string;
  energy?: string;
  rhythm?: string;
  melody_harmony?: string;
  transitions?: string;
  // Optional per-category scores (1–5). When present, dot-score system is rendered.
  scores?: {
    arrangement?: number;
    instrumentation?: number;
    energy?: number;
    rhythm?: number;
    melody_harmony?: number;
    transitions?: number;
  };
}

interface SectionFeedbackProps {
  sections: SectionData[];
  onSectionClick?: (name: string, timestampStart: string) => void;
  onTimestampClick?: (timestampStart: string) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Category config
// Color names map: arrangement=cyan(primary), instrumentation=pink(secondary),
// energy=amber, rhythm=orange, melody=purple, transitions=emerald
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORY_CONFIG = [
  {
    key: "arrangement",
    label: "Arrangement",
    icon: LayoutList,
    color: "text-primary",
    accentBorder: "border-l-cyan-400",
    dotColor: "bg-cyan-400",
  },
  {
    key: "instrumentation",
    label: "Instrumentation",
    icon: Guitar,
    color: "text-secondary",
    accentBorder: "border-l-pink-500",
    dotColor: "bg-pink-500",
  },
  {
    key: "energy",
    label: "Energy & Dynamics",
    icon: Zap,
    color: "text-yellow-400",
    accentBorder: "border-l-yellow-400",
    dotColor: "bg-yellow-400",
  },
  {
    key: "rhythm",
    label: "Rhythm & Groove",
    icon: Drum,
    color: "text-orange-400",
    accentBorder: "border-l-orange-400",
    dotColor: "bg-orange-400",
  },
  {
    key: "melody_harmony",
    label: "Melody & Harmony",
    icon: Music,
    color: "text-purple-400",
    accentBorder: "border-l-purple-400",
    dotColor: "bg-purple-400",
  },
  {
    key: "transitions",
    label: "Transitions",
    icon: ArrowRight,
    color: "text-emerald-400",
    accentBorder: "border-l-emerald-400",
    dotColor: "bg-emerald-400",
  },
] as const;

type CategoryKey = (typeof CATEGORY_CONFIG)[number]["key"];

// ─────────────────────────────────────────────────────────────────────────────
// Dot score renderer
// ─────────────────────────────────────────────────────────────────────────────
function DotScore({
  score,
  dotColor,
}: {
  score: number;
  dotColor: string;
}) {
  const clamped = Math.max(1, Math.min(5, Math.round(score)));

  // Tier-based filled dot color override
  let filledClass = dotColor;
  if (clamped <= 2) filledClass = "bg-red-500";
  else if (clamped === 3) filledClass = "bg-amber-400";

  return (
    <div className="flex items-center gap-0.5 shrink-0">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`w-1.5 h-1.5 rounded-full ${
            i < clamped ? filledClass : "bg-white/15"
          }`}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Determine the left accent border class for a card
// If scores are present, find the lowest-scored category with content and use
// that category's accent color. Otherwise fall back to a dim primary border.
// ─────────────────────────────────────────────────────────────────────────────
function getAccentBorderClass(section: SectionData): string {
  if (!section.scores) return "border-l-primary/40";

  let lowestScore = Infinity;
  let lowestBorder = "border-l-primary/40";

  for (const cat of CATEGORY_CONFIG) {
    const hasFeedback = !!section[cat.key as keyof SectionData];
    if (!hasFeedback) continue;
    const score = section.scores[cat.key as CategoryKey] ?? Infinity;
    if (score < lowestScore) {
      lowestScore = score;
      lowestBorder = cat.accentBorder;
    }
  }

  return lowestBorder;
}

// ─────────────────────────────────────────────────────────────────────────────
// Section card
// ─────────────────────────────────────────────────────────────────────────────
function SectionCard({
  section,
  onExpandClick,
  onTimestampClick,
}: {
  section: SectionData;
  onExpandClick: () => void;
  onTimestampClick: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const filledCategories = CATEGORY_CONFIG.filter(
    (c) => section[c.key as keyof SectionData]
  ).length;

  const accentBorder = getAccentBorderClass(section);

  const handleToggle = () => {
    setExpanded((prev) => !prev);
    onExpandClick();
  };

  return (
    <div
      className={`rounded-xl border border-border-subtle bg-surface/30 overflow-hidden transition-all hover:border-primary/20 border-l-4 ${accentBorder}`}
    >
      {/* Header — expand/collapse target */}
      <div
        className="flex items-center justify-between px-4 py-4 cursor-pointer select-none"
        onClick={handleToggle}
      >
        <div className="flex items-center gap-3">
          {/* Timestamp pill — separate tap target that seeks the waveform */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTimestampClick();
            }}
            className="shrink-0 inline-flex items-center gap-1 bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/20 hover:border-primary/40 active:scale-95 transition-all cursor-pointer"
            title="Seek to this section"
          >
            {section.timestamp_start}
          </button>

          {/* Section name + range */}
          <div>
            <p className="text-sm font-bold text-foreground font-sans leading-tight">
              {section.name}
            </p>
            <p className="text-[10px] text-muted font-mono mt-0.5">
              {section.timestamp_start} — {section.timestamp_end}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-muted font-mono hidden sm:block">
            {filledCategories}/6 categories
          </span>
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-muted shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted shrink-0" />
          )}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-border-subtle">
          {CATEGORY_CONFIG.map(({ key, label, icon: Icon, color, dotColor }) => {
            const rawFeedback =
              section[key as keyof SectionData] ||
              (section as any).feedback?.[key];

            if (!rawFeedback) return null;

            let feedbackStr = "";
            if (typeof rawFeedback === "string") {
              feedbackStr = rawFeedback;
            } else if (typeof rawFeedback === "object" && rawFeedback !== null) {
              feedbackStr =
                (rawFeedback as any).text ||
                (rawFeedback as any).description ||
                (rawFeedback as any).action ||
                JSON.stringify(rawFeedback);
            } else {
              feedbackStr = String(rawFeedback);
            }

            const categoryScore =
              section.scores?.[key as CategoryKey];

            return (
              <div
                key={key}
                className="px-4 py-3 border-b border-border-subtle/50 last:border-0"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                      {label}
                    </span>
                  </div>

                  {/* Dot score — only rendered when score data is present */}
                  {categoryScore !== undefined && (
                    <DotScore score={categoryScore} dotColor={dotColor} />
                  )}
                </div>

                <p className="text-sm text-foreground font-sans leading-relaxed whitespace-pre-wrap">
                  {feedbackStr}
                </p>
              </div>
            );
          })}

        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SectionFeedback — exported component
// ─────────────────────────────────────────────────────────────────────────────
export default function SectionFeedback({
  sections,
  onSectionClick,
  onTimestampClick,
}: SectionFeedbackProps) {
  if (!sections || sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Music className="w-10 h-10 text-muted/30 mb-4" />
        <p className="text-muted text-sm font-sans">
          Section analysis will appear here after processing.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {sections.map((section, i) => (
        <SectionCard
          key={i}
          section={section}
          // onExpandClick fires for non-timestamp header clicks (no seek needed)
          onExpandClick={() => {}}
          // onTimestampClick fires when the pill is tapped — seeks the waveform
          onTimestampClick={() => {
            // Prefer the dedicated onTimestampClick prop; fall back to onSectionClick
            if (onTimestampClick) {
              onTimestampClick(section.timestamp_start);
            } else {
              onSectionClick?.(section.name, section.timestamp_start);
            }
          }}
        />
      ))}
    </div>
  );
}
