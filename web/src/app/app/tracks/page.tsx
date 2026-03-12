import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Music2, Plus } from "lucide-react";
import TrackCard from "@/components/tracks/TrackCard";
import { Suspense } from "react";
import TrackFilters from "@/components/tracks/TrackFilters";

export default async function TracksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; sort?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch all tracks with session counts
  const { data: tracks } = await supabase
    .from("tracks")
    .select(`
      id,
      name,
      genre,
      subgenre,
      daw,
      current_completion_score,
      created_at,
      sessions!sessions_track_id_fkey(id, completion_score, created_at, coaching_data)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Process tracks for display
  const processedTracks = (tracks || []).map((track) => {
    const sessions = (track.sessions as any[]) || [];
    const lastSession = sessions.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];
    const energyCurve =
      lastSession?.coaching_data?.energy_curve ||
      lastSession?.coaching_data?.basic?.energy_curve;
    return {
      ...track,
      sessionCount: sessions.length,
      lastSessionDate: lastSession?.created_at || track.created_at,
      energyCurve,
      completionScore: track.current_completion_score || 0,
    };
  });

  // Filter + sort via URL params (server-side so it works without JS)
  const { q: rawQ, filter: rawFilter, sort: rawSort } = await searchParams;
  const q = rawQ?.toLowerCase() || "";
  const filter = rawFilter || "all";
  const sort = rawSort || "newest";

  let filtered = processedTracks.filter((t) => {
    if (q && !t.name.toLowerCase().includes(q)) return false;
    if (filter === "in_progress" && t.completionScore >= 80) return false;
    if (filter === "finished" && t.completionScore < 80) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "oldest")
      return (
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    if (sort === "score_high") return b.completionScore - a.completionScore;
    if (sort === "score_low") return a.completionScore - b.completionScore;
    // newest (default)
    return (
      new Date(b.lastSessionDate).getTime() -
      new Date(a.lastSessionDate).getTime()
    );
  });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
            My Tracks
          </h1>
          <p className="font-sans text-sm text-muted mt-1">
            {processedTracks.length} track{processedTracks.length !== 1 ? "s" : ""} in your library
          </p>
        </div>
        <Link
          href="/app/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity shadow-[0_0_16px_rgba(166,236,224,0.2)]"
        >
          <Plus className="w-4 h-4" />
          New Session
        </Link>
      </div>

      {/* Filters — client component inside Suspense so searchParams work */}
      <Suspense>
        <TrackFilters totalCount={filtered.length} />
      </Suspense>

      {/* Track grid */}
      {filtered.length === 0 ? (
        <div className="bg-surface/30 border border-border-subtle rounded-2xl p-12 flex flex-col items-center text-center">
          <Music2 className="w-10 h-10 text-muted/30 mb-4" />
          {processedTracks.length === 0 ? (
            <>
              <h3 className="font-sans font-bold text-foreground mb-2">
                No tracks yet
              </h3>
              <p className="font-sans text-sm text-muted mb-6 max-w-xs">
                Upload your first track to start getting AI coaching.
              </p>
              <Link
                href="/app/new"
                className="px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
              >
                Start Your First Session
              </Link>
            </>
          ) : (
            <>
              <h3 className="font-sans font-bold text-foreground mb-2">
                No tracks match your filters
              </h3>
              <Link
                href="/app/tracks"
                className="mt-2 text-primary font-sans text-sm font-semibold hover:underline"
              >
                Clear filters
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((track, index) => (
            <div
              key={track.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${Math.min(index * 40, 200)}ms` }}
            >
              <TrackCard
                id={track.id}
                name={track.name}
                genre={track.genre}
                subgenre={track.subgenre}
                daw={track.daw}
                completionScore={track.completionScore}
                sessionCount={track.sessionCount}
                lastSessionDate={track.lastSessionDate}
                energyCurve={track.energyCurve}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
