import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import {
  Upload,
  MessageSquare,
  BookOpen,
  ArrowRight,
  Music2,
  Plus,
} from "lucide-react";
import StatsCards from "@/components/dashboard/StatsCards";
import ChallengeCard from "@/components/dashboard/ChallengeCard";
import { learnModules } from "@/data/learn-modules";
import ModuleCard from "@/components/learn/ModuleCard";

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatScore(score: number) {
  if (score >= 80) return { label: "Finished", color: "text-primary" };
  if (score >= 50) return { label: "In Progress", color: "text-yellow-400" };
  return { label: "Early Stage", color: "text-muted" };
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 80
      ? "bg-primary"
      : score >= 50
      ? "bg-yellow-400"
      : "bg-muted/40";
  return (
    <div className="w-full h-1.5 bg-background/60 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${color} transition-all`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

// ─── Page Component ─────────────────────────────────────────────────────────

export default async function AppDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, subscription_tier, is_pro, sessions_this_month")
    .eq("id", user.id)
    .single();

  const displayName =
    profile?.display_name ||
    user.email?.split("@")[0] ||
    "Producer";

  // Fetch recent tracks (last 4)
  const { data: recentTracks } = await supabase
    .from("tracks")
    .select("id, name, genre, subgenre, daw, current_completion_score, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(4);

  // Stats queries
  const { count: totalTracks } = await supabase
    .from("tracks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  // Average completion score across all sessions
  const { data: avgData } = await supabase
    .from("sessions")
    .select("completion_score")
    .eq("user_id", user.id)
    .not("completion_score", "is", null);

  const avgScore =
    avgData && avgData.length > 0
      ? Math.round(
          avgData.reduce((sum, s) => sum + (s.completion_score || 0), 0) /
            avgData.length
        )
      : 0;

  // Finished tracks this month (score >= 80)
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count: finishedThisMonth } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("completion_score", 80)
    .gte("created_at", startOfMonth.toISOString());

  // Fetch active challenge
  const { data: challenge } = await supabase
    .from("challenges")
    .select("id, title, description, ends_at")
    .eq("is_active", true)
    .single();

  // Fetch most recent session that has coaching_data (for Level Up section)
  const { data: recentSession } = await supabase
    .from("sessions")
    .select("coaching_data")
    .eq("user_id", user.id)
    .not("coaching_data", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  // Compute weak dimensions from the most recent session's section scores
  // Dimension keys in scores object → learn-modules dimension → slug
  const dimensionSlugMap: Record<string, string> = {
    arrangement: "arrangement-templates",
    instrumentation: "choosing-instruments",
    energy: "energy-and-dynamics",
    rhythm: "groove-and-rhythm",
    melody_harmony: "writing-melodies",
    transitions: "transition-techniques",
  };

  type WeakModule = {
    slug: string;
    avg: number;
  };

  const weakModules: WeakModule[] = (() => {
    const sections = recentSession?.coaching_data?.sections;
    if (!Array.isArray(sections) || sections.length === 0) return [];

    const totals: Record<string, { sum: number; count: number }> = {};

    for (const section of sections) {
      const scores = section?.scores;
      if (!scores || typeof scores !== "object") continue;
      for (const dimKey of Object.keys(dimensionSlugMap)) {
        const val = scores[dimKey];
        if (typeof val === "number" && val >= 1 && val <= 5) {
          if (!totals[dimKey]) totals[dimKey] = { sum: 0, count: 0 };
          totals[dimKey].sum += val;
          totals[dimKey].count += 1;
        }
      }
    }

    const results: WeakModule[] = [];
    for (const [dimKey, { sum, count }] of Object.entries(totals)) {
      const avg = sum / count;
      if (avg < 3.5) {
        results.push({ slug: dimensionSlugMap[dimKey], avg });
      }
    }

    // Sort ascending (worst first), take top 2
    results.sort((a, b) => a.avg - b.avg);
    return results.slice(0, 2);
  })();

  const tier =
    profile?.subscription_tier || (profile?.is_pro ? "pro" : "free");

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 pb-24">
      {/* Welcome header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-1">
            Welcome back
          </p>
          <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
            {displayName}
          </h1>
        </div>
        <Link
          href="/app/new"
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity shadow-[0_0_16px_rgba(166,236,224,0.2)]"
        >
          <Plus className="w-4 h-4" />
          New Session
        </Link>
      </div>

      {/* Stats row */}
      <div className="mb-8">
        <StatsCards
          totalTracks={totalTracks ?? 0}
          avgScore={avgScore}
          finishedThisMonth={finishedThisMonth ?? 0}
          plan={tier as "free" | "pro" | "studio"}
        />
      </div>

      {/* Recent Tracks */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Recent Tracks
          </h2>
          <Link
            href="/app/tracks"
            className="flex items-center gap-1.5 text-muted hover:text-foreground font-sans text-xs font-semibold transition-colors"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!recentTracks || recentTracks.length === 0 ? (
          <div className="bg-surface/30 border border-border-subtle rounded-2xl p-10 flex flex-col items-center text-center">
            <Music2 className="w-10 h-10 text-muted/30 mb-4" />
            <h3 className="font-sans font-bold text-foreground mb-2">
              No tracks yet
            </h3>
            <p className="font-sans text-sm text-muted mb-6 max-w-xs">
              Upload your first track and get AI coaching that actually helps you finish it.
            </p>
            <Link
              href="/app/new"
              className="px-5 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Start Your First Session
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentTracks.map((track, index) => {
              const score = track.current_completion_score || 0;
              const { label, color } = formatScore(score);
              return (
                <Link
                  key={track.id}
                  href={`/app/tracks/${track.id}`}
                  className="animate-fade-in-up bg-surface/40 border border-border-subtle rounded-2xl p-4 hover:border-primary/30 hover:bg-surface/60 hover:-translate-y-1 hover:shadow-lg transition-all group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-background/60 border border-border-subtle flex items-center justify-center group-hover:border-primary/30 transition-colors">
                      <Music2 className="w-4 h-4 text-muted group-hover:text-primary transition-colors" />
                    </div>
                    <span className={`font-mono text-[9px] uppercase tracking-widest ${color}`}>
                      {label}
                    </span>
                  </div>
                  <p className="font-sans font-bold text-foreground text-sm mb-1 truncate">
                    {track.name}
                  </p>
                  {track.genre && (
                    <p className="font-mono text-[10px] text-muted mb-3 truncate">
                      {track.genre}
                      {track.subgenre && ` / ${track.subgenre}`}
                    </p>
                  )}
                  <ScoreBar score={score} />
                  <p className={`font-mono text-[10px] mt-1 ${color}`}>
                    {score}%
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Level Up — Suggested Learning */}
      {weakModules.length > 0 && (
        <div className="mb-8">
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted mb-1">
            Level Up
          </h2>
          <p className="text-xs text-muted/60 font-sans mb-4">
            Based on your latest session
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {weakModules.map(({ slug }) => {
              const mod = learnModules.find((m) => m.slug === slug);
              if (!mod) return null;
              return (
                <ModuleCard
                  key={mod.slug}
                  slug={mod.slug}
                  title={mod.title}
                  dimension={mod.dimension}
                  readTime={mod.readTime}
                  description={mod.description}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Active Challenge */}
      {challenge && (
        <div className="mb-8">
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted mb-4">
            This Week's Challenge
          </h2>
          <ChallengeCard
            title={challenge.title}
            description={challenge.description}
            endsAt={challenge.ends_at}
          />
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              href: "/app/new",
              icon: Upload,
              label: "Upload New Track",
              desc: "Start a new coaching session",
              primary: true,
            },
            {
              href: "/app/chat",
              icon: MessageSquare,
              label: "Chat Coach",
              desc: "Ask a quick question",
              primary: false,
            },
            {
              href: "/app/genres",
              icon: BookOpen,
              label: "Genre Library",
              desc: "Browse arrangement guides",
              primary: false,
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all group hover:-translate-y-1 hover:shadow-lg ${
                action.primary
                  ? "border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50"
                  : "border-border-subtle bg-surface/40 hover:border-border-subtle/80 hover:bg-surface/60"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  action.primary
                    ? "bg-primary/20 border border-primary/40"
                    : "bg-background/60 border border-border-subtle"
                }`}
              >
                <action.icon
                  className={`w-4 h-4 ${
                    action.primary ? "text-primary" : "text-muted group-hover:text-foreground transition-colors"
                  }`}
                />
              </div>
              <div>
                <p
                  className={`font-sans font-bold text-sm ${
                    action.primary ? "text-primary" : "text-foreground"
                  }`}
                >
                  {action.label}
                </p>
                <p className="font-sans text-xs text-muted">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
