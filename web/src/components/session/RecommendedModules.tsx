"use client";

import Link from "next/link";
import { learnModules } from "@/data/learn-modules";

// ─────────────────────────────────────────────────────────────────────────────
// Types — mirrors SectionFeedback's SectionData shape
// ─────────────────────────────────────────────────────────────────────────────
interface SectionData {
  name: string;
  timestamp_start: string;
  timestamp_end: string;
  scores?: {
    arrangement?: number;
    instrumentation?: number;
    energy?: number;
    rhythm?: number;
    melody_harmony?: number;
    transitions?: number;
  };
}

interface RecommendedModulesProps {
  sections: SectionData[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Dimension → module slug + display config
// ─────────────────────────────────────────────────────────────────────────────
const DIMENSION_CONFIG = [
  {
    key: "arrangement" as const,
    slug: "arrangement-templates",
    label: "Arrangement",
    pillClass: "bg-cyan-400/15 text-cyan-400 border-cyan-400/30",
  },
  {
    key: "instrumentation" as const,
    slug: "choosing-instruments",
    label: "Instrumentation",
    pillClass: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  },
  {
    key: "energy" as const,
    slug: "energy-and-dynamics",
    label: "Energy",
    pillClass: "bg-yellow-400/15 text-yellow-400 border-yellow-400/30",
  },
  {
    key: "rhythm" as const,
    slug: "groove-and-rhythm",
    label: "Rhythm",
    pillClass: "bg-orange-400/15 text-orange-400 border-orange-400/30",
  },
  {
    key: "melody_harmony" as const,
    slug: "writing-melodies",
    label: "Melody",
    pillClass: "bg-purple-400/15 text-purple-400 border-purple-400/30",
  },
  {
    key: "transitions" as const,
    slug: "transition-techniques",
    label: "Transitions",
    pillClass: "bg-emerald-400/15 text-emerald-400 border-emerald-400/30",
  },
] as const;

type DimensionKey = (typeof DIMENSION_CONFIG)[number]["key"];

// ─────────────────────────────────────────────────────────────────────────────
// RecommendedModules
// ─────────────────────────────────────────────────────────────────────────────
export default function RecommendedModules({ sections }: RecommendedModulesProps) {
  if (!sections || sections.length === 0) return null;

  // Average each dimension score across all sections that have scores
  const totals: Record<DimensionKey, { sum: number; count: number }> = {
    arrangement: { sum: 0, count: 0 },
    instrumentation: { sum: 0, count: 0 },
    energy: { sum: 0, count: 0 },
    rhythm: { sum: 0, count: 0 },
    melody_harmony: { sum: 0, count: 0 },
    transitions: { sum: 0, count: 0 },
  };

  for (const section of sections) {
    if (!section.scores) continue;
    for (const dim of DIMENSION_CONFIG) {
      const score = section.scores[dim.key];
      if (score !== undefined) {
        totals[dim.key].sum += score;
        totals[dim.key].count += 1;
      }
    }
  }

  // Find dimensions with average score < 3.5, sorted ascending (worst first)
  const weakDimensions = DIMENSION_CONFIG.filter((dim) => {
    const { sum, count } = totals[dim.key];
    if (count === 0) return false;
    return sum / count < 3.5;
  })
    .map((dim) => ({
      ...dim,
      avg: totals[dim.key].sum / totals[dim.key].count,
    }))
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3);

  if (weakDimensions.length === 0) return null;

  return (
    <div className="bg-surface/30 border border-border-subtle rounded-xl p-4 mt-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-3">
        Level Up
      </p>
      <div className="flex flex-col gap-2">
        {weakDimensions.map((dim) => {
          const module = learnModules.find((m) => m.slug === dim.slug);
          if (!module) return null;
          return (
            <Link
              key={dim.key}
              href={`/app/learn/${dim.slug}`}
              className="flex items-center justify-between gap-3 bg-surface/50 hover:bg-surface/80 border border-border-subtle hover:border-primary/20 rounded-lg px-3 py-2.5 transition-all group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${dim.pillClass}`}
                >
                  {dim.label}
                </span>
                <span className="text-xs text-foreground font-sans truncate leading-snug">
                  {module.title}
                </span>
              </div>
              <span className="text-[10px] text-primary font-mono whitespace-nowrap group-hover:text-primary/80 transition-colors">
                Read Guide →
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
