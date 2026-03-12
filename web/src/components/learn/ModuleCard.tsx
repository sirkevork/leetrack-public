"use client";

import Link from "next/link";
import type { Dimension } from "@/data/learn-modules";

interface ModuleCardProps {
  slug: string;
  title: string;
  dimension: Dimension;
  readTime: number;
  description: string;
}

const dimensionStyles: Record<Dimension, string> = {
  arrangement:
    "bg-primary/10 text-primary border border-primary/20",
  instrumentation:
    "bg-secondary/10 text-secondary border border-secondary/20",
  energy:
    "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20",
  rhythm:
    "bg-orange-400/10 text-orange-400 border border-orange-400/20",
  melody:
    "bg-purple-400/10 text-purple-400 border border-purple-400/20",
  transitions:
    "bg-green-400/10 text-green-400 border border-green-400/20",
};

const dimensionLabels: Record<Dimension, string> = {
  arrangement: "Arrangement",
  instrumentation: "Instrumentation",
  energy: "Energy",
  rhythm: "Rhythm",
  melody: "Melody",
  transitions: "Transitions",
};

export default function ModuleCard({
  slug,
  title,
  dimension,
  readTime,
  description,
}: ModuleCardProps) {
  return (
    <Link href={"/app/learn/" + slug} className="block group">
      <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5 hover:border-primary/25 transition-colors h-full flex flex-col">
        {/* Dimension pill */}
        <span
          className={`inline-flex self-start items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${dimensionStyles[dimension]}`}
        >
          {dimensionLabels[dimension]}
        </span>

        {/* Title */}
        <p className="font-sans font-bold text-foreground text-base mt-3">
          {title}
        </p>

        {/* Description */}
        <p className="font-sans text-sm text-muted mt-1 flex-1">
          {description}
        </p>

        {/* Bottom row */}
        <div className="flex items-center justify-between mt-4">
          <span className="font-mono text-[10px] text-muted">
            {readTime} min read
          </span>
          <span className="text-xs text-primary">Read →</span>
        </div>
      </div>
    </Link>
  );
}
