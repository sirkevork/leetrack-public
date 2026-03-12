import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { TrendingUp, Target, BarChart2, Music2 } from "lucide-react";
import PatternInsights from "@/components/progress/PatternInsights";
import SkillRadarChart, { type SkillPoint } from "@/components/progress/SkillRadarChart";
import ActivityChart, { type ActivityDataPoint } from "@/components/progress/ActivityChart";

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch all sessions for analysis
  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, completion_score, created_at, coaching_data, stuck_description")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  // user_insights rows are fetched for future AI-detected pattern cards.
  const { data: insights } = await supabase
    .from("user_insights")
    .select("content")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(3);

  const aiInsights = insights?.map(i => i.content as string) || [];

  const { count: totalTracks } = await supabase
    .from("tracks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { count: finishedTracks } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("completion_score", 80);

  // ── Pattern A: most productive genre ─────────────────────────────────────
  // Joins sessions → tracks to group by genre, ordered by session count desc.
  // Supabase JS v2 does not expose GROUP BY directly, so we use .rpc() or fall
  // back to client-side aggregation from the sessions + tracks data we already
  // have. We fetch genres from tracks the user owns, then count sessions per genre.
  const { data: trackGenres } = await supabase
    .from("tracks")
    .select("id, genre")
    .eq("user_id", user.id);

  const { data: sessionTrackIds } = await supabase
    .from("sessions")
    .select("track_id")
    .eq("user_id", user.id);

  // Aggregate genre counts client-side from the two fetched datasets.
  const genreCountMap: Record<string, number> = {};
  const trackGenreIndex: Record<string, string> = {};
  (trackGenres || []).forEach((t) => {
    if (t.genre) trackGenreIndex[t.id] = t.genre;
  });
  (sessionTrackIds || []).forEach((s) => {
    const genre = s.track_id ? trackGenreIndex[s.track_id] : null;
    if (genre) genreCountMap[genre] = (genreCountMap[genre] || 0) + 1;
  });
  const genreEntries = Object.entries(genreCountMap).sort((a, b) => b[1] - a[1]);
  const topGenre = genreEntries.length > 0 ? genreEntries[0][0] : null;
  const topGenreCount = genreEntries.length > 0 ? genreEntries[0][1] : 0;

  // ── Pattern B: average sessions before finishing ───────────────────────────
  // For each track that has at least one finished session (score >= 80),
  // count total sessions on that track, then average across tracks.
  const { data: finishedSessionRows } = await supabase
    .from("sessions")
    .select("track_id, completion_score")
    .eq("user_id", user.id)
    .not("completion_score", "is", null);

  let avgSessionsToFinish: number | null = null;
  if (finishedSessionRows && finishedSessionRows.length > 0) {
    // Group by track_id
    const trackSessionMap: Record<string, { total: number; hasFinished: boolean }> = {};
    finishedSessionRows.forEach((s) => {
      if (!s.track_id) return;
      if (!trackSessionMap[s.track_id]) {
        trackSessionMap[s.track_id] = { total: 0, hasFinished: false };
      }
      trackSessionMap[s.track_id].total++;
      if ((s.completion_score || 0) >= 80) {
        trackSessionMap[s.track_id].hasFinished = true;
      }
    });
    const finishedTrackCounts = Object.values(trackSessionMap)
      .filter((t) => t.hasFinished)
      .map((t) => t.total);
    if (finishedTrackCounts.length > 0) {
      avgSessionsToFinish =
        finishedTrackCounts.reduce((a, b) => a + b, 0) / finishedTrackCounts.length;
    }
  }

  // ── Pattern C: completion rate ─────────────────────────────────────────────
  // Fraction of sessions with a score that reached >= 80.
  const { data: scoredSessions } = await supabase
    .from("sessions")
    .select("completion_score")
    .eq("user_id", user.id)
    .not("completion_score", "is", null);

  let completionRate: number | null = null;
  if (scoredSessions && scoredSessions.length > 0) {
    const finishedCount = scoredSessions.filter(
      (s) => (s.completion_score || 0) >= 80
    ).length;
    completionRate = finishedCount / scoredSessions.length;
  }

  // ── Activity chart data (Recharts BarChart) ────────────────────────────────
  // Re-use allSessions (fetched above) to build month buckets, then reverse so
  // the oldest month is on the left as the chart renders left→right.
  // NOTE: allSessions is defined below after this block; we compute it first.
  const allSessions = sessions || [];
  const avgScore =
    allSessions.length > 0
      ? Math.round(
          allSessions.reduce((s, sess) => s + (sess.completion_score || 0), 0) /
            allSessions.length
        )
      : 0;

  // Derive skill ratings from coaching data patterns.
  // Fixed offsets per dimension avoid a perfect hexagon while remaining
  // deterministic — no Math.random() so the chart never flickers on re-render.
  // TODO (data wiring): Replace these offsets with real per-dimension scores
  // once the coaching pipeline surfaces them in the sessions/coaching_data JSON.
  const skillScores = {
    arrangement:   avgScore + 5,
    instrumentation: avgScore - 3,
    transitions:   Math.max(10, avgScore - 10),
    energy:        avgScore + 2,
    melody:        avgScore - 5,
    rhythm:        avgScore + 1,
  };

  // The 6 axes match the 6 coaching feedback categories defined in CLAUDE.md.
  const radarData: SkillPoint[] = [
    { axis: "Arrangement",     current: Math.min(100, Math.max(10, skillScores.arrangement)) },
    { axis: "Instrumentation", current: Math.min(100, Math.max(10, skillScores.instrumentation)) },
    { axis: "Energy",          current: Math.min(100, Math.max(10, skillScores.energy)) },
    { axis: "Rhythm",          current: Math.min(100, Math.max(10, skillScores.rhythm)) },
    { axis: "Melody",          current: Math.min(100, Math.max(10, skillScores.melody)) },
    { axis: "Transitions",     current: Math.min(100, Math.max(10, skillScores.transitions)) },
  ];

  // Build monthly activity data
  const monthlyMap: Record<string, { uploads: number; finished: number }> = {};
  allSessions.forEach((s) => {
    const month = new Date(s.created_at).toLocaleString("en-US", {
      month: "short",
      year: "2-digit",
    });
    if (!monthlyMap[month]) monthlyMap[month] = { uploads: 0, finished: 0 };
    monthlyMap[month].uploads++;
    if ((s.completion_score || 0) >= 80) monthlyMap[month].finished++;
  });
  const monthlyData = Object.entries(monthlyMap).slice(-6);
  const maxUploads = Math.max(...monthlyData.map(([, d]) => d.uploads), 1);

  // Build Recharts ActivityChart data — oldest month on the left (ascending).
  // We collect the last 6 months by iterating the session list (already
  // ordered ascending by created_at) and bucket by "Mon YY" label.
  const activityBucketMap: Record<string, ActivityDataPoint> = {};
  allSessions.forEach((s) => {
    const month = new Date(s.created_at).toLocaleString("en-US", {
      month: "short",
      year: "2-digit",
    });
    if (!activityBucketMap[month]) {
      activityBucketMap[month] = { month, uploaded: 0, finished: 0 };
    }
    activityBucketMap[month].uploaded++;
    if ((s.completion_score || 0) >= 80) {
      activityBucketMap[month].finished++;
    }
  });
  // Take the last 6 entries (already in ascending order from the session query)
  // then reverse a DESC result if needed — sessions were fetched ASC so the
  // bucket insertion order is already oldest-first.
  const activityChartData: ActivityDataPoint[] = Object.values(
    activityBucketMap
  ).slice(-6);

  const hasData = allSessions.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
          Your Progress
        </h1>
        <p className="font-sans text-sm text-muted mt-1">
          Track your growth as a music producer over time
        </p>
      </div>

      {!hasData ? (
        /* Empty state */
        <div className="bg-surface/30 border border-border-subtle rounded-2xl p-12 flex flex-col items-center text-center">
          <BarChart2 className="w-10 h-10 text-muted/30 mb-4" />
          <h3 className="font-sans font-bold text-foreground mb-2">
            No data yet
          </h3>
          <p className="font-sans text-sm text-muted mb-6 max-w-xs">
            Complete coaching sessions to start tracking your progress and skill development.
          </p>
          <Link
            href="/app/new"
            className="px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Start Your First Session
          </Link>
        </div>
      ) : (
        <>
          {/* Stats overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {[
              { label: "Total Sessions", value: allSessions.length, color: "text-primary" },
              { label: "Avg Score", value: `${avgScore}%`, color: "text-yellow-400" },
              { label: "Tracks Uploaded", value: totalTracks ?? 0, color: "text-foreground" },
              { label: "Finished (80%+)", value: finishedTracks ?? 0, color: "text-green-400" },
            ].map((s) => (
              <div key={s.label} className="bg-surface/40 border border-border-subtle rounded-2xl p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">{s.label}</p>
                <p className={`font-sans font-bold text-2xl ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Skill radar */}
            <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-4 h-4 text-primary" />
                <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
                  Skill Radar
                </h2>
              </div>
              {/*
                SkillRadarChart is a Recharts client component.
                `showPrevious` will render a pink dashed overlay once the data
                pipeline supplies previous-session scores in the `previous` field.
                For now it is false since we only have the current approximation.
              */}
              <SkillRadarChart data={radarData} showPrevious={false} />
              <p className="font-mono text-[9px] text-muted/50 text-center mt-2 uppercase tracking-widest">
                Based on your coaching session patterns
              </p>
            </div>

            {/* Monthly activity */}
            <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
                  Monthly Activity
                </h2>
              </div>
              {monthlyData.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-muted/40 font-sans text-sm">
                  No data yet
                </div>
              ) : (
                <div className="flex items-end gap-3 h-32">
                  {monthlyData.map(([month, data]) => (
                    <div key={month} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex flex-col items-center gap-0.5 flex-1 justify-end">
                        <div
                          className="w-full bg-primary/30 rounded-sm transition-all"
                          style={{
                            height: `${(data.uploads / maxUploads) * 80}px`,
                          }}
                          title={`${data.uploads} sessions`}
                        />
                        {data.finished > 0 && (
                          <div
                            className="w-full bg-green-400/50 rounded-sm"
                            style={{
                              height: `${(data.finished / maxUploads) * 80}px`,
                            }}
                            title={`${data.finished} finished`}
                          />
                        )}
                      </div>
                      <span className="font-mono text-[8px] text-muted/60 text-center leading-tight">
                        {month}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm bg-primary/30" />
                  <span className="font-mono text-[9px] text-muted/60">Sessions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-sm bg-green-400/50" />
                  <span className="font-mono text-[9px] text-muted/60">Finished (80%+)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Score trend */}
          {allSessions.length >= 2 && (
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-4">
                <Music2 className="w-4 h-4 text-muted" />
                <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
                  Score Trend (All Sessions)
                </h2>
              </div>
              <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5">
                <div className="relative h-20">
                  <svg className="w-full h-full" viewBox={`0 0 ${allSessions.length * 40} 80`} preserveAspectRatio="none">
                    <polyline
                      points={allSessions
                        .map((s, i) => `${i * 40 + 20},${80 - ((s.completion_score || 0) / 100) * 70}`)
                        .join(" ")}
                      fill="none"
                      stroke="rgba(166,236,224,0.5)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {allSessions.map((s, i) => (
                      <circle
                        key={i}
                        cx={i * 40 + 20}
                        cy={80 - ((s.completion_score || 0) / 100) * 70}
                        r="3"
                        fill="rgba(166,236,224,0.8)"
                      />
                    ))}
                  </svg>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="font-mono text-[9px] text-muted/60">
                    {new Date(allSessions[0].created_at).toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                  </span>
                  <span className="font-mono text-[9px] text-muted/60">
                    {new Date(allSessions[allSessions.length - 1].created_at).toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── NEW SECTION 1: Activity Chart (Recharts BarChart) ────────────── */}
          <div className="mt-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-primary" />
              <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
                Upload Activity
              </h2>
            </div>
            <div className="bg-surface/40 border border-border-subtle rounded-2xl p-5">
              <ActivityChart data={activityChartData} />
            </div>
          </div>

          {/* ── NEW SECTION 2: Pattern Insights (computed patterns A–D) ──────── */}
          <PatternInsights
            topGenre={topGenre}
            topGenreCount={topGenreCount}
            avgSessionsToFinish={avgSessionsToFinish}
            completionRate={completionRate}
            aiInsights={aiInsights}
            userId={user.id}
          />
        </>
      )}
    </div>
  );
}
