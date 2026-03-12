import { createClient } from "@/utils/supabase/server";
import { Flame, Clock } from "lucide-react";
import ChallengeCard from "@/components/challenges/ChallengeCard";
import PastChallengeCard from "@/components/challenges/PastChallengeCard";
import BadgeGrid from "@/components/challenges/BadgeGrid";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Calculate how many full days remain between now and ends_at.
 * Returns null when ends_at is not set.
 */
function getDaysLeft(endsAt: string | null): number | null {
  if (!endsAt) return null;
  const diffMs = new Date(endsAt).getTime() - Date.now();
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

// ─── Page Component ──────────────────────────────────────────────────────────

export default async function ChallengesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // ── 1. Active challenge ─────────────────────────────────────────────────
  const { data: activeChallenge } = await supabase
    .from("challenges")
    .select("id, title, description, rules, constraints, ends_at, badge_name, badge_icon, difficulty")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  // ── 2. Check if the current user has completed the active challenge ──────
  let activeIsCompleted = false;
  if (activeChallenge) {
    const { data: completion } = await supabase
      .from("challenge_completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("challenge_id", activeChallenge.id)
      .maybeSingle();
    activeIsCompleted = !!completion;
  }

  // ── 3. Upcoming challenges (next 2 inactive challenges by ends_at) ─────────
  const { data: upcomingChallenges } = await supabase
    .from("challenges")
    .select("title, difficulty, ends_at")
    .eq("is_active", false)
    .gt("ends_at", new Date().toISOString())
    .order("ends_at", { ascending: true })
    .limit(2);

  const upcoming = upcomingChallenges || [];

  // ── 4. Earned badges from user_badges table ──────────────────────────────
  const { data: earnedBadgeRows } = await supabase
    .from("user_badges")
    .select("badge_name")
    .eq("user_id", user.id);

  const earnedBadgeNames = new Set<string>(
    (earnedBadgeRows || []).map((row) => row.badge_name)
  );

  // ── 5. Past completions with challenge details ───────────────────────────
  const { data: pastCompletions } = await supabase
    .from("challenge_completions")
    .select(
      `
      id,
      completed_at,
      challenges (
        title,
        description,
        badge_name,
        badge_icon
      )
    `
    )
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false });

  // Normalise the join — Supabase returns the FK relation as an object or null.
  type CompletionRow = {
    id: string;
    completed_at: string;
    challenges: {
      title: string;
      description: string;
      badge_name: string | null;
      badge_icon: string | null;
    } | null;
  };
  const completions: CompletionRow[] = (pastCompletions || []) as unknown as CompletionRow[];

  // ── Derived values ────────────────────────────────────────────────────────
  const daysLeft = activeChallenge ? getDaysLeft(activeChallenge.ends_at) : null;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
          Challenges
        </h1>
        <p className="font-sans text-sm text-muted mt-1">
          Weekly challenges to push your skills and build finishing habits
        </p>
      </div>

      {/* ── Section 1: Active Challenge ─────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-4 h-4 text-secondary" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            This Week's Challenge
          </h2>
          {activeChallenge && (
            <span className="px-2 py-0.5 rounded-full bg-secondary/10 border border-secondary/30 font-mono text-[9px] text-secondary uppercase tracking-wider">
              Active
            </span>
          )}
        </div>

        {activeChallenge ? (
          <div className="animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            <ChallengeCard
              id={activeChallenge.id}
              title={activeChallenge.title}
              description={activeChallenge.description}
              rules={activeChallenge.rules ?? []}
              constraints={activeChallenge.constraints ?? []}
              badgeName={activeChallenge.badge_name}
              badgeIcon={activeChallenge.badge_icon}
              daysLeft={daysLeft}
              isCompleted={activeIsCompleted}
              difficulty={activeChallenge.difficulty as "easy" | "medium" | "hard" | undefined}
            />
          </div>
        ) : (
          <div className="bg-surface/30 border border-border-subtle rounded-2xl p-8 flex flex-col items-center text-center">
            <Flame className="w-8 h-8 text-muted/30 mb-3" />
            <p className="font-sans font-bold text-foreground mb-1">
              No active challenge this week
            </p>
            <p className="font-sans text-sm text-muted">
              Check back soon — new challenges drop weekly.
            </p>
          </div>
        )}
      </div>

      {/* ── Section 2: Coming Up Next ──────────────────────────────────── */}
      {upcoming.length > 0 && (
        <div className="mb-8">
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted mb-4">
            Coming Up Next
          </h2>
          <div className="space-y-3">
            {upcoming.map((challenge) => {
              const startsIn = Math.ceil(
                (new Date(challenge.ends_at).getTime() - Date.now()) / 86400000
              );
              const difficultyKey = challenge.difficulty as "easy" | "medium" | "hard" | null;
              const difficultyStyles: Record<"easy" | "medium" | "hard", string> = {
                easy: "text-green-400 bg-green-400/10 border-green-400/30",
                medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
                hard: "text-orange-400 bg-orange-400/10 border-orange-400/30",
              };
              return (
                <div
                  key={challenge.title}
                  className="bg-surface/30 border border-border-subtle rounded-xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold text-foreground">{challenge.title}</p>
                    {difficultyKey && difficultyStyles[difficultyKey] && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${difficultyStyles[difficultyKey]}`}
                      >
                        {difficultyKey}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted font-mono shrink-0">
                    Starts in {startsIn} day{startsIn !== 1 ? "s" : ""}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Section 3: Badge Collection ────────────────────────────────── */}
      <BadgeGrid earnedBadgeNames={earnedBadgeNames} />

      {/* ── Section 3: Past Challenges ─────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-muted" />
          <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
            Completed Challenges
          </h2>
          {completions.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-surface border border-border-subtle font-mono text-[9px] text-muted uppercase tracking-wider">
              {completions.length}
            </span>
          )}
        </div>

        {completions.length === 0 ? (
          <div className="bg-surface/30 border border-border-subtle rounded-2xl p-8 flex flex-col items-center text-center">
            <Clock className="w-8 h-8 text-muted/30 mb-3" />
            <p className="font-sans text-sm text-muted">
              Complete your first challenge to see your history here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {completions.map((item) => {
              // Skip rows where the join returned no challenge data
              if (!item.challenges) return null;
              return (
                <PastChallengeCard
                  key={item.id}
                  title={item.challenges.title}
                  description={item.challenges.description}
                  badgeName={item.challenges.badge_name}
                  badgeIcon={item.challenges.badge_icon}
                  completedAt={item.completed_at}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
