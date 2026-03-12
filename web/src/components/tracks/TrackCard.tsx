"use client";

import Link from "next/link";
import { Music2 } from "lucide-react";
import MiniWaveform from "@/components/tracks/MiniWaveform";

interface TrackCardProps {
  id: string;
  name: string;
  genre?: string | null;
  subgenre?: string | null;
  daw?: string | null;
  completionScore: number;
  sessionCount: number;
  lastSessionDate?: string | null;
  energyCurve?: number[];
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

// Returns the score bar fill color matching CompletionScore thresholds.
function getScoreBarColor(score: number): string {
  if (score >= 90) return "#00f0ff";
  if (score >= 70) return "#2ed573";
  if (score >= 50) return "#c8d62b";
  if (score >= 25) return "#ffa502";
  return "#ff4757";
}

// Returns the score text color class.
function getScoreTextColor(score: number): string {
  if (score >= 90) return "text-primary";
  if (score >= 70) return "text-[#2ed573]";
  if (score >= 50) return "text-[#c8d62b]";
  if (score >= 25) return "text-[#ffa502]";
  return "text-[#ff4757]";
}

// Returns genre badge classes based on genre family keyword matching.
function getGenreBadgeClasses(genre: string): string {
  const g = genre.toLowerCase();

  const isElectronic =
    ["house", "techno", "dnb", "drum and bass", "dubstep", "trance", "bass", "ambient", "electronic", "edm", "garage", "jungle", "breakbeat"].some((k) => g.includes(k));

  const isHipHop =
    ["trap", "lo-fi", "lofi", "boom bap", "drill", "phonk", "hip-hop", "hiphop", "hip hop", "rap"].some((k) => g.includes(k));

  const isPopRnb =
    ["pop", "r&b", "rnb", "soul", "funk", "disco"].some((k) => g.includes(k));

  if (isElectronic)
    return "border border-cyan-500/30 text-cyan-400 bg-cyan-500/10";
  if (isHipHop)
    return "border border-violet-500/30 text-violet-400 bg-violet-500/10";
  if (isPopRnb)
    return "border border-pink-500/30 text-pink-400 bg-pink-500/10";

  // Fallback for rock, jazz, classical, other
  return "border border-border-subtle text-muted bg-surface/50";
}

export default function TrackCard({
  id,
  name,
  genre,
  subgenre,
  daw,
  completionScore,
  sessionCount,
  lastSessionDate,
  energyCurve,
}: TrackCardProps) {
  const dawLabel = daw ? (DAW_LABELS[daw] || daw) : null;
  const dateLabel = lastSessionDate
    ? new Date(lastSessionDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const scoreBarColor = getScoreBarColor(completionScore);
  const scoreTextColor = getScoreTextColor(completionScore);
  const genreBadgeClasses = genre ? getGenreBadgeClasses(genre) : "";

  return (
    <Link
      href={`/app/tracks/${id}`}
      className="group block bg-surface/30 border border-border-subtle rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-primary/30 transition-all duration-200"
    >
      {/* MiniWaveform header — 60px tall, full width, gradient overlay at bottom */}
      <div className="relative h-[60px] w-full overflow-hidden bg-background/40">
        <div className="absolute inset-0 px-3 pt-2 pb-1">
          <MiniWaveform curve={energyCurve} hoverable={true} height={44} />
        </div>
        {/* Gradient overlay fading to card background */}
        <div
          className="absolute bottom-0 left-0 right-0 h-5 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, transparent, var(--surface-color))",
            opacity: 0.5,
          }}
        />
      </div>

      {/* Card body */}
      <div className="p-4 pt-3">
        {/* Track name */}
        <div className="flex items-start gap-2 mb-2.5">
          <Music2 className="w-3.5 h-3.5 text-muted mt-0.5 shrink-0 group-hover:text-primary transition-colors" />
          <p className="font-sans font-bold text-foreground text-sm leading-snug line-clamp-2">
            {name}
          </p>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {genre && (
            <span
              className={`font-mono text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 ${genreBadgeClasses}`}
            >
              {genre}
              {subgenre && ` / ${subgenre}`}
            </span>
          )}
          {dawLabel && (
            <span className="font-mono text-[10px] uppercase tracking-widest rounded-full px-2 py-0.5 border border-border-subtle text-muted bg-surface/50">
              {dawLabel}
            </span>
          )}
        </div>

        {/* Completion bar — 4px height */}
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-1.5">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${completionScore}%`,
              backgroundColor: scoreBarColor,
            }}
          />
        </div>
        <p className={`font-mono text-[10px] ${scoreTextColor}`}>
          {completionScore}% complete
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-border-subtle/50">
          <span className="font-mono text-[10px] text-muted">
            {sessionCount} session{sessionCount !== 1 ? "s" : ""}
          </span>
          {dateLabel && (
            <span className="font-mono text-[11px] text-muted">
              {dateLabel}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
