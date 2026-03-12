import Link from "next/link";
import { Music2, ArrowLeft } from "lucide-react";
import DAWBadge from "@/components/ui/DAWBadge";
import GenreBadge from "@/components/ui/GenreBadge";
import CompletionScore from "@/components/ui/CompletionScore";

interface SessionHeaderProps {
  trackName: string;
  daw: string;
  genre: string;
  subgenre?: string | null;
  bpm: number | null;
  musicalKey: string | null;
  completionScore: number;
  overallSummary?: string;
}

export default function SessionHeader({
  trackName,
  daw,
  genre,
  subgenre,
  bpm,
  musicalKey,
  completionScore,
  overallSummary,
}: SessionHeaderProps) {
  return (
    <div className="border-b border-border-subtle bg-background/80 backdrop-blur-xl sticky top-0 z-30 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        {/* Top row: back + title + score */}
        <div className="flex items-center gap-4">
          <Link
            href="/app/tracks"
            className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors font-semibold uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:block">Tracks</span>
          </Link>

          <div className="flex items-center gap-3 flex-1 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Music2 className="w-3.5 h-3.5 text-primary" />
            </div>
            <h1 className="text-base font-bold font-sans text-foreground truncate">
              {trackName}
            </h1>
          </div>

          <div className="shrink-0">
            <CompletionScore score={completionScore} size="sm" />
          </div>
        </div>

        {/* Second row: badges and metadata */}
        <div className="flex items-center gap-2 flex-wrap">
          {daw && <DAWBadge daw={daw} />}
          {genre && <GenreBadge genre={genre} subgenre={subgenre} />}
          {bpm && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-surface border border-border-subtle rounded-full text-xs font-mono text-muted">
              {Math.round(bpm)} BPM
            </span>
          )}
          {musicalKey && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-surface border border-border-subtle rounded-full text-xs font-mono text-muted">
              {musicalKey}
            </span>
          )}
        </div>

        {/* Overall summary — shown if available */}
        {overallSummary && (
          <p className="text-xs text-muted font-sans leading-relaxed border-l-2 border-primary/30 pl-3">
            {overallSummary}
          </p>
        )}
      </div>
    </div>
  );
}
