"use client";

import { Lightbulb, TrendingUp, Music2, BarChart2, Lock, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { generatePatternInsightsAction } from "@/app/actions/generate-insights";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PatternInsightsProps {
  // Pattern A — most productive genre
  topGenre: string | null;
  topGenreCount: number;
  // Pattern B — average sessions before finishing
  avgSessionsToFinish: number | null;
  // Pattern C — completion rate (0–1)
  completionRate: number | null;
  // Pattern D — AI detected insights
  aiInsights?: string[];
  userId: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rateColor(rate: number): string {
  if (rate > 0.5) return "text-green-400";
  if (rate >= 0.2) return "text-yellow-400";
  return "text-red-400";
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InsightCard({
  icon: Icon,
  iconColor,
  label,
  children,
}: {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface/40 border border-border-subtle rounded-2xl p-4 flex items-start gap-3">
      <div className={`mt-0.5 shrink-0 ${iconColor}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
          {label}
        </p>
        {children}
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PatternInsights({
  topGenre,
  topGenreCount,
  avgSessionsToFinish,
  completionRate,
  aiInsights = [],
  userId,
}: PatternInsightsProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const result = await generatePatternInsightsAction(userId);
      if (result && result.success) {
        // Refresh the page data to fetch the newly created insight from Supabase
        router.refresh();
      } else {
        alert(result?.reason || "Failed to generate pattern insights.");
      }
    } catch (e) {
      console.error(e);
      alert("An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-secondary" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Pattern Insights
          </h2>
        </div>
        
        {/* Generate Button positioned opposite the heading */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border-subtle hover:border-primary/50 text-xs font-sans font-bold text-foreground transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-primary" />
          )}
          {isGenerating ? "Analyzing..." : "Generate AI Analysis"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Pattern A — Most productive genre */}
        <div className="animate-fade-in-up" style={{ animationDelay: "0ms" }}>
          <InsightCard
            icon={Music2}
            iconColor="text-primary"
            label="Most Productive Genre"
          >
            {topGenre ? (
              <p className="font-sans text-sm text-foreground leading-relaxed">
                You produce the most in{" "}
                <span className="font-bold text-primary">{topGenre}</span>. You
                have{" "}
                <span className="font-bold text-foreground">{topGenreCount}</span>{" "}
                {topGenreCount === 1 ? "session" : "sessions"} in this genre.
              </p>
            ) : (
              <p className="font-sans text-sm text-muted leading-relaxed">
                Not enough data yet. Complete more sessions to see your top genre.
              </p>
            )}
          </InsightCard>
        </div>

        {/* Pattern B — Average sessions to finish */}
        <div className="animate-fade-in-up" style={{ animationDelay: "70ms" }}>
          <InsightCard
            icon={TrendingUp}
            iconColor="text-yellow-400"
            label="Sessions to Finish"
          >
            {avgSessionsToFinish !== null ? (
              <p className="font-sans text-sm text-foreground leading-relaxed">
                On average, you take{" "}
                <span className="font-bold text-yellow-400">
                  {avgSessionsToFinish.toFixed(1)}
                </span>{" "}
                {avgSessionsToFinish === 1 ? "session" : "sessions"} to finish a
                track.
              </p>
            ) : (
              <p className="font-sans text-sm text-muted leading-relaxed">
                Finish a track (80%+ score) to see your average session count.
              </p>
            )}
          </InsightCard>
        </div>

        {/* Pattern C — Completion rate */}
        <div className="animate-fade-in-up" style={{ animationDelay: "140ms" }}>
          <InsightCard
            icon={BarChart2}
            iconColor="text-muted"
            label="Completion Rate"
          >
            {completionRate !== null ? (
              <p className="font-sans text-sm text-foreground leading-relaxed">
                You've finished{" "}
                <span
                  className={`font-bold ${rateColor(completionRate)}`}
                >
                  {Math.round(completionRate * 100)}%
                </span>{" "}
                of uploaded tracks.
              </p>
            ) : (
              <p className="font-sans text-sm text-muted leading-relaxed">
                Upload and complete tracks to see your completion rate.
              </p>
            )}
          </InsightCard>
        </div>

        {/* Pattern D — AI Insights */}
        {aiInsights.length > 0 ? (
          aiInsights.map((insight, index) => (
            <div
              key={index}
              className="animate-fade-in-up md:col-span-2 lg:col-span-1"
              style={{ animationDelay: `${210 + index * 70}ms` }}
            >
              <InsightCard
                icon={Lightbulb}
                iconColor="text-purple-400"
                label="AI Insight"
              >
                <p className="font-sans text-sm text-foreground leading-relaxed">
                  {insight}
                </p>
              </InsightCard>
            </div>
          ))
        ) : (
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "210ms" }}
          >
            <InsightCard
              icon={Lightbulb}
              iconColor="text-muted/40"
              label="More Coming Soon"
            >
              <p className="font-sans text-sm text-muted leading-relaxed">
                Complete more tracks to uncover deeper AI pattern analysis.
              </p>
            </InsightCard>
          </div>
        )}
      </div>

      {/* Studio plan upsell */}
      <div className="mt-3 bg-surface/30 border border-border-subtle rounded-2xl p-4 flex items-start gap-3">
        <Lock className="w-4 h-4 text-muted/40 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-sans text-xs text-muted leading-relaxed">
            Detailed pattern analysis (recurring habits, mixing tendencies,
            sound selection patterns) is available in the{" "}
            <span className="inline-flex items-center gap-1 align-middle">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted/60 bg-surface border border-border-subtle rounded px-1.5 py-0.5">
                Studio
              </span>
            </span>{" "}
            plan.
          </p>
        </div>
      </div>
    </div>
  );
}
