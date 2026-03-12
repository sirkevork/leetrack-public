import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import TriageRanking from "@/components/triage/TriageRanking";
import TriageEmpty from "@/components/triage/TriageEmpty";
import { type TriageCardProps, type TriageBand } from "@/components/triage/TriageCard";

// Derive a triage band from a completion score
function getBand(score: number): TriageBand {
  if (score >= 60) return "almost-there";
  if (score >= 40) return "good-progress";
  if (score >= 20) return "getting-started";
  return "just-started";
}

// Band sort order — lower index = higher priority
const BAND_ORDER: TriageBand[] = [
  "almost-there",
  "good-progress",
  "getting-started",
  "just-started",
];

export default async function TriagePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: tracks } = await supabase
    .from("tracks")
    .select(`
      id, name, genre, daw, bpm, key,
      sessions(id, completion_score, created_at, coaching_data)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Enrich each track with derived fields
  const enriched = (tracks || []).map((track) => {
    const sessions = (track.sessions as any[]) || [];

    const latestScore = sessions.reduce((max: number, s: any) => {
      const score = typeof s.completion_score === "number" ? s.completion_score : 0;
      return Math.max(max, score);
    }, 0);

    const sortedSessions = [...sessions].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const lastSessionAt = sortedSessions[0]?.created_at ?? null;
    const sessionCount = sessions.length;
    const isFinished = latestScore >= 80;

    return {
      id: track.id,
      name: track.name,
      genre: track.genre ?? "",
      daw: track.daw ?? "",
      latestScore,
      sessionCount,
      lastSessionAt,
      isFinished,
    };
  });

  // Split into unfinished and finished
  const unfinished = enriched.filter((t) => !t.isFinished);
  const finished = enriched.filter((t) => t.isFinished);

  // Sort unfinished by band priority, then by lastSessionAt descending within band
  const sorted = [...unfinished].sort((a, b) => {
    const bandA = BAND_ORDER.indexOf(getBand(a.latestScore));
    const bandB = BAND_ORDER.indexOf(getBand(b.latestScore));
    if (bandA !== bandB) return bandA - bandB;
    // Within the same band — most recently worked on first
    const timeA = a.lastSessionAt ? new Date(a.lastSessionAt).getTime() : 0;
    const timeB = b.lastSessionAt ? new Date(b.lastSessionAt).getTime() : 0;
    return timeB - timeA;
  });

  // Build ranked props for TriageRanking
  const rankedTracks: TriageCardProps[] = sorted.map((track, index) => ({
    rank: index + 1,
    trackId: track.id,
    trackName: track.name,
    genre: track.genre,
    daw: track.daw,
    latestScore: track.latestScore,
    sessionCount: track.sessionCount,
    lastSessionAt: track.lastSessionAt,
    band: getBand(track.latestScore),
    isTopPick: index === 0,
  }));

  const showEmpty = unfinished.length < 2;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight mb-1">
          Track Triage
        </h1>
        <p className="font-mono text-sm text-muted">
          Which track should you finish first?
        </p>
      </div>

      {/* Main content */}
      {showEmpty ? (
        <TriageEmpty />
      ) : (
        <>
          <TriageRanking rankedTracks={rankedTracks} />

          {/* Finished tracks — collapsed disclosure */}
          {finished.length > 0 && (
            <details className="mt-8 group">
              <summary className="flex items-center gap-2 cursor-pointer list-none select-none font-mono text-sm text-muted hover:text-foreground transition-colors">
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                {finished.length} finished track{finished.length !== 1 ? "s" : ""}
              </summary>
              <div className="mt-4 flex flex-col gap-2 pl-6">
                {finished.map((track) => (
                  <Link
                    key={track.id}
                    href={`/app/tracks/${track.id}`}
                    className="flex items-center justify-between bg-surface/20 border border-border-subtle rounded-xl px-4 py-3 hover:border-primary/20 transition-colors group"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground leading-snug">
                        {track.name}
                      </p>
                      {track.genre && (
                        <p className="font-mono text-[10px] text-muted uppercase tracking-widest mt-0.5">
                          {track.genre}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-xs text-[#2ed573] shrink-0 ml-4">
                      {track.latestScore}%
                    </span>
                  </Link>
                ))}
              </div>
            </details>
          )}
        </>
      )}
    </div>
  );
}
