import { learnModules, Dimension } from "@/data/learn-modules";
import ModuleCard from "@/components/learn/ModuleCard";
import Link from "next/link";
import { BookOpen } from "lucide-react";

const allDimensions: Dimension[] = [
  "arrangement",
  "instrumentation",
  "energy",
  "rhythm",
  "melody",
  "transitions",
];

const dimensionLabels: Record<Dimension, string> = {
  arrangement: "Arrangement",
  instrumentation: "Instrumentation",
  energy: "Energy",
  rhythm: "Rhythm",
  melody: "Melody",
  transitions: "Transitions",
};

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ dim?: string }>;
}) {
  const { dim } = await searchParams;

  // Validate the dim param against known dimensions
  const activeDim: Dimension | null =
    dim && allDimensions.includes(dim as Dimension)
      ? (dim as Dimension)
      : null;

  const filteredModules = activeDim
    ? learnModules.filter((m) => m.dimension === activeDim)
    : learnModules;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
          Learning
        </h1>
        <p className="font-sans text-sm text-muted mt-1">
          Short guides to level up every dimension of your production
        </p>
      </div>

      {/* Dimension filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          href="/app/learn"
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
            !activeDim
              ? "bg-surface border border-border-subtle text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          All
        </Link>
        {allDimensions.map((d) => (
          <Link
            key={d}
            href={`/app/learn?dim=${d}`}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              activeDim === d
                ? "bg-surface border border-border-subtle text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {dimensionLabels[d]}
          </Link>
        ))}
      </div>

      {/* Module grid */}
      {filteredModules.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredModules.map((module) => (
            <ModuleCard
              key={module.slug}
              slug={module.slug}
              title={module.title}
              dimension={module.dimension}
              readTime={module.readTime}
              description={module.description}
            />
          ))}
        </div>
      ) : (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <BookOpen className="w-10 h-10 text-muted/30" />
          <p className="font-sans text-sm text-muted">
            No modules for this dimension yet.
          </p>
        </div>
      )}
    </div>
  );
}
