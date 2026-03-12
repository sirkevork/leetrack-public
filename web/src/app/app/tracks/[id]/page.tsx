import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Music2,
  Upload,
  ExternalLink,
  TrendingUp,
  Calendar,
} from "lucide-react";
import SnapshotCompare from "@/components/tracks/SnapshotCompare";

// ─── Score color helpers (matches CompletionScore thresholds) ────────────────

function getScoreColor(score: number): string {
  if (score >= 90) return "#a6ece0";
  if (score >= 70) return "#2ed573";
  if (score >= 50) return "#c8d62b";
  if (score >= 25) return "#ffa502";
  return "#ff4757";
}

function getScoreTextClass(score: number): string {
  if (score >= 90) return "text-primary";
  if (score >= 70) return "text-[#2ed573]";
  if (score >= 50) return "text-[#c8d62b]";
  if (score >= 25) return "text-[#ffa502]";
  return "text-[#ff4757]";
}

// ─── Score chart (inline SVG, server-safe) ───────────────────────────────────

interface ScoreDataPoint {
  date: string;
  score: number;
}

function ScoreTimeline({ sessions }: { sessions: ScoreDataPoint[] }) {
  if (sessions.length === 0) return null;

  const chartWidth = sessions.length * 60;
  const chartHeight = 100;

  const points = sessions
    .map((s, i) => {
      const x = i * 60 + 30;
      // Leave 4px padding at top so dots don't clip
      const y = chartHeight - (s.score / 100) * (chartHeight - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="relative">
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-right pr-2">
        {[100, 75, 50, 25, 0].map((v) => (
          <span key={v} className="font-mono text-[9px] text-muted/60 leading-none">
            {v}
          </span>
        ))}
      </div>

      {/* Chart area */}
      <div className="ml-7 relative h-32">
        <svg
          className="w-full h-full"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
        >
          {/* Horizontal grid lines */}
          {[25, 50, 75].map((v) => (
            <line
              key={v}
              x1="0"
              y1={chartHeight - (v / 100) * (chartHeight - 8) - 4}
              x2={chartWidth}
              y2={chartHeight - (v / 100) * (chartHeight - 8) - 4}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}

          {/* Score line — uses var(--primary) via literal color for SVG */}
          <polyline
            points={points}
            fill="none"
            stroke="rgba(166,236,224,0.6)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data dots with per-score threshold color */}
          {sessions.map((s, i) => {
            const x = i * 60 + 30;
            const y = chartHeight - (s.score / 100) * (chartHeight - 8) - 4;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4"
                fill={getScoreColor(s.score)}
                style={{ filter: `drop-shadow(0 0 3px ${getScoreColor(s.score)}99)` }}
              />
            );
          })}
        </svg>

        {/* X-axis session labels */}
        <div className="flex mt-1" style={{ width: "100%" }}>
          {sessions.map((s, i) => (
            <div
              key={i}
              className="text-center"
              style={{ width: `${100 / sessions.length}%` }}
            >
              <span className="font-mono text-[8px] text-muted/60 leading-none block">
                S{i + 1}
              </span>
              <span className="font-mono text-[7px] text-muted/40 leading-none block">
                {s.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function TrackDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: track, error } = await supabase
    .from("tracks")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !track) return notFound();

  // Fetch all sessions for this track, oldest first (for the chart)
  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, completion_score, created_at, coaching_data, stuck_description")
    .eq("track_id", track.id)
    .order("created_at", { ascending: true });

  const processedSessions = (sessions || []).map((s, i) => ({
    ...s,
    sessionNumber: i + 1,
    score: s.completion_score || 0,
    date: new Date(s.created_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    summary:
      s.coaching_data?.overall_summary ||
      s.coaching_data?.summary ||
      null,
  }));

  const scoreData = processedSessions.map((s) => ({
    date: s.date,
    score: s.score,
  }));

  const currentScore = track.current_completion_score || 0;

  const DAW_LABELS: Record<string, string> = {
    fl_studio: "FL Studio",
    ableton: "Ableton Live",
    logic: "Logic Pro",
    studio_one: "Studio One",
    bitwig: "Bitwig",
    pro_tools: "Pro Tools",
    cubase: "Cubase",
    reaper: "Reaper",
    garageband: "GarageBand",
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Back link */}
      <Link
        href="/app/tracks"
        className="flex items-center gap-1.5 text-muted hover:text-foreground font-sans text-sm font-semibold transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        My Tracks
      </Link>

      {/* Track header card */}
      <div className="bg-surface/30 border border-border-subtle rounded-2xl p-5 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
              <Music2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-xl text-foreground tracking-tight mb-1">
                {track.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                {track.genre && (
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 font-mono text-[9px] text-primary uppercase tracking-wider">
                    {track.genre}
                    {track.subgenre && ` / ${track.subgenre}`}
                  </span>
                )}
                {track.daw && (
                  <span className="px-2 py-0.5 rounded-full bg-background/60 border border-border-subtle font-mono text-[9px] text-muted uppercase tracking-wider">
                    {DAW_LABELS[track.daw] || track.daw}
                  </span>
                )}
                {track.bpm && (
                  <span className="px-2 py-0.5 rounded-full bg-background/60 border border-border-subtle font-mono text-[9px] text-muted uppercase tracking-wider">
                    {track.bpm} BPM
                  </span>
                )}
                {track.key && (
                  <span className="px-2 py-0.5 rounded-full bg-background/60 border border-border-subtle font-mono text-[9px] text-muted uppercase tracking-wider">
                    {track.key}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Current completion score */}
          <div className="text-right shrink-0">
            <p
              className={`font-sans font-bold text-3xl ${getScoreTextClass(currentScore)}`}
            >
              {currentScore}%
            </p>
            <p className="font-mono text-[10px] text-muted uppercase tracking-widest">
              Completion
            </p>
          </div>
        </div>

        {/* Actions row */}
        <div className="mt-4 flex items-center gap-3">
          <Link
            href="/app/new"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity shadow-[0_0_12px_rgba(166,236,224,0.15)]"
          >
            <Upload className="w-3.5 h-3.5" />
            New Version
          </Link>
          <p className="font-mono text-[10px] text-muted uppercase tracking-widest">
            Upload a new version to continue coaching
          </p>
        </div>
      </div>

      {/* Score progression chart — only shown when there are 2+ sessions */}
      {processedSessions.length > 1 && (
        <div className="bg-surface/30 rounded-xl border border-border-subtle p-4 mb-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
              Score Progression
            </h2>
          </div>
          <ScoreTimeline sessions={scoreData} />
        </div>
      )}

      {/* Coaching session history */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-muted" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Coaching History ({processedSessions.length} session{processedSessions.length !== 1 ? "s" : ""})
          </h2>
        </div>

        {processedSessions.length === 0 ? (
          <div className="bg-surface/30 border border-border-subtle rounded-2xl p-8 text-center">
            <p className="font-sans text-muted">No coaching sessions yet for this track.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {processedSessions
              .slice()
              .reverse()
              .map((session, index) => {
                const scoreColor = getScoreColor(session.score);
                const scoreTextClass = getScoreTextClass(session.score);
                return (
                  <Link
                    key={session.id}
                    href={`/app/session/${session.id}`}
                    className="group block border-l-2 border-primary/30 hover:border-primary/60 pl-4 py-2 mb-2 rounded-r-lg transition-all hover:bg-white/[0.02] cursor-pointer animate-fade-in-up focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-sans font-bold text-foreground text-sm">
                          Session {session.sessionNumber}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          {session.date}
                        </p>
                        {session.summary && (
                          <p className="font-sans text-xs text-muted mt-1 line-clamp-2">
                            {session.summary}
                          </p>
                        )}
                      </div>

                      {/* Score badge */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${scoreTextClass}`}
                          style={{
                            borderColor: `${scoreColor}40`,
                            background: `${scoreColor}12`,
                          }}
                        >
                          {session.score}%
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-muted/40 group-hover:text-muted transition-colors" />
                      </div>
                    </div>

                    {/* Score bar */}
                    <div className="mt-2 w-full h-1 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${session.score}%`,
                          backgroundColor: scoreColor,
                        }}
                      />
                    </div>
                  </Link>
                );
              })}
          </div>
        )}
      </div>

      {/* Compare Snapshots — only shown when there are 2+ sessions */}
      {processedSessions.length >= 2 && (
        <div className="mt-6 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <SnapshotCompare
            sessions={processedSessions.map((s) => ({
              id: s.id,
              created_at: s.created_at,
              completion_score: s.completion_score,
              coaching_data: s.coaching_data,
            }))}
          />
        </div>
      )}
    </div>
  );
}
