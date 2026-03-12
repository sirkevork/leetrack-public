"use client";

import Link from "next/link";

export type TriageBand =
  | "almost-there"
  | "good-progress"
  | "getting-started"
  | "just-started";

export interface TriageCardProps {
  rank: number;
  trackId: string;
  trackName: string;
  genre: string;
  daw: string;
  latestScore: number;
  sessionCount: number;
  lastSessionAt: string | null;
  band: TriageBand;
  isTopPick: boolean;
}

const DAW_LABELS: Record<string, string> = {
  fl_studio: "FL Studio",
  ableton: "Ableton",
  logic: "Logic Pro",
  studio_one: "Studio One",
  bitwig: "Bitwig",
  pro_tools: "Pro Tools",
  cubase: "Cubase",
  reaper: "Reaper",
  garageband: "GarageBand",
};

// Score bar fill color — mirrors TrackCard thresholds
function getScoreBarColor(score: number): string {
  if (score >= 90) return "#00f0ff";
  if (score >= 70) return "#2ed573";
  if (score >= 50) return "#c8d62b";
  if (score >= 25) return "#ffa502";
  return "#ff4757";
}

// Genre badge classes — mirrors TrackCard genre colouring
function getGenreBadgeClasses(genre: string): string {
  const g = genre.toLowerCase();

  const isElectronic = [
    "house", "techno", "dnb", "drum and bass", "dubstep", "trance",
    "bass", "ambient", "electronic", "edm", "garage", "jungle", "breakbeat",
  ].some((k) => g.includes(k));

  const isHipHop = [
    "trap", "lo-fi", "lofi", "boom bap", "drill", "phonk",
    "hip-hop", "hiphop", "hip hop", "rap",
  ].some((k) => g.includes(k));

  const isPopRnb = ["pop", "r&b", "rnb", "soul", "funk", "disco"].some((k) =>
    g.includes(k)
  );

  if (isElectronic) return "border border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
  if (isHipHop) return "border border-violet-500/30 text-violet-400 bg-violet-500/10";
  if (isPopRnb) return "border border-pink-500/30 text-pink-400 bg-pink-500/10";
  return "border border-border-subtle text-muted bg-surface/50";
}

// Band badge visual style
function getBandBadgeClasses(band: TriageBand): string {
  switch (band) {
    case "almost-there":
      return "bg-primary/15 text-primary border-primary/30";
    case "good-progress":
      return "bg-yellow-400/15 text-yellow-400 border-yellow-400/30";
    case "getting-started":
      return "bg-orange-400/15 text-orange-400 border-orange-400/30";
    case "just-started":
      return "bg-muted/15 text-muted border-border-subtle";
  }
}

// Band badge label
function getBandLabel(band: TriageBand): string {
  switch (band) {
    case "almost-there":   return "Almost there";
    case "good-progress":  return "Good progress";
    case "getting-started": return "Getting started";
    case "just-started":   return "Just started";
  }
}

// One-liner coaching reasoning per band
function getBandReasoning(band: TriageBand): string {
  switch (band) {
    case "almost-there":
      return "This track just needs a final section and transitions to cross the finish line.";
    case "good-progress":
      return "Strong core. Define the structure and add the missing elements to push past 80%.";
    case "getting-started":
      return "Early days but promising. Focus on nailing the arrangement template before going deeper.";
    case "just-started":
      return "Blank canvas. Pick a reference track and sketch the full arrangement first.";
  }
}

// Human-readable relative date from ISO string
function relativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function TriageCard({
  rank,
  trackId,
  trackName,
  genre,
  daw,
  latestScore,
  sessionCount,
  lastSessionAt,
  band,
  isTopPick,
}: TriageCardProps) {
  const dawLabel = daw ? (DAW_LABELS[daw] || daw) : null;
  const genreBadgeClasses = genre ? getGenreBadgeClasses(genre) : "";
  const bandBadgeClasses = getBandBadgeClasses(band);
  const scoreBarColor = getScoreBarColor(latestScore);

  const cardClasses = isTopPick
    ? "flex items-start gap-4 bg-surface/30 border border-primary/40 rounded-2xl p-4 hover:border-primary/60 transition-colors cursor-pointer shadow-[0_0_20px_rgba(166,236,224,0.06)]"
    : "flex items-start gap-4 bg-surface/30 border border-border-subtle rounded-2xl p-4 hover:border-primary/20 transition-colors cursor-pointer";

  return (
    <Link href={`/app/tracks/${trackId}`} className={cardClasses}>
      {/* Rank number */}
      <span className="font-mono font-black text-3xl text-muted/20 w-8 shrink-0 leading-none mt-1 select-none">
        {rank}
      </span>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* "Start Here" badge — only for rank 1 */}
        {isTopPick && (
          <span className="inline-block mb-1.5 bg-primary text-background font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full">
            Start Here
          </span>
        )}

        {/* Track name */}
        <p className="text-sm font-semibold text-foreground leading-snug mb-2 truncate">
          {trackName}
        </p>

        {/* Genre + DAW badges */}
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {genre && (
            <span
              className={`font-mono text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${genreBadgeClasses}`}
            >
              {genre}
            </span>
          )}
          {dawLabel && (
            <span className="font-mono text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 border border-border-subtle text-muted bg-surface/50">
              {dawLabel}
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-1.5">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${latestScore}%`,
              backgroundColor: scoreBarColor,
            }}
          />
        </div>

        {/* Score label */}
        <p className="font-mono text-xs text-muted mb-1">{latestScore}% complete</p>

        {/* Triage reasoning */}
        <p className="text-xs text-muted italic mb-2">{getBandReasoning(band)}</p>

        {/* Session meta */}
        <p className="font-mono text-[10px] text-muted/60">
          {sessionCount} session{sessionCount !== 1 ? "s" : ""}
          {lastSessionAt ? ` · last ${relativeDate(lastSessionAt)}` : ""}
        </p>
      </div>

      {/* Band badge — right side */}
      <div className="shrink-0 self-start pt-0.5">
        <span
          className={`font-mono text-[10px] rounded-full px-2 py-0.5 border ${bandBadgeClasses}`}
        >
          {getBandLabel(band)}
        </span>
      </div>
    </Link>
  );
}
