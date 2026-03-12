import { Trophy, Lock } from "lucide-react";

// All badges that can possibly be earned on Leetrack.
// Add new entries here as new challenges are introduced.
export const PREDEFINED_BADGES = [
  {
    name: "Minimalist",
    icon: "🎯",
    description: "Finished a track with only 5 instruments",
  },
  {
    name: "Speed Runner",
    icon: "⚡",
    description: "Finished a track in under 2 hours",
  },
  {
    name: "Genre Explorer",
    icon: "🌍",
    description: "Completed a challenge in a new genre",
  },
  {
    name: "Stock Only",
    icon: "🎹",
    description: "Used only stock presets for a full track",
  },
  {
    name: "Streak Master",
    icon: "🔥",
    description: "Maintained a 7-day streak",
  },
  {
    name: "Perfectionist Slayer",
    icon: "⚔️",
    description: "Finished 5 tracks in one month",
  },
  {
    name: "First Finish",
    icon: "🏁",
    description: "Scored 80%+ on your first track",
  },
] as const;

interface BadgeGridProps {
  // Set of badge_name strings pulled from user_badges table for this user.
  earnedBadgeNames: Set<string>;
}

export default function BadgeGrid({ earnedBadgeNames }: BadgeGridProps) {
  const earnedCount = PREDEFINED_BADGES.filter((b) =>
    earnedBadgeNames.has(b.name)
  ).length;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-4 h-4 text-yellow-400" />
        <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-muted">
          Badge Collection
        </h2>
        <span className="px-2 py-0.5 rounded-full bg-surface border border-border-subtle font-mono text-[9px] text-muted uppercase tracking-wider">
          {earnedCount} / {PREDEFINED_BADGES.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {PREDEFINED_BADGES.map((badge, index) => {
          const isEarned = earnedBadgeNames.has(badge.name);
          return (
            <div
              key={badge.name}
              className={`relative bg-surface/40 border rounded-2xl p-4 flex flex-col items-center text-center gap-2 transition-all animate-scale-in ${
                isEarned
                  ? "border-secondary/20"
                  : "border-border-subtle opacity-30"
              }`}
              style={{ animationDelay: `${index * 30}ms` }}
            >
              {/* Lock overlay for unearned */}
              {!isEarned && (
                <div className="absolute top-2 right-2">
                  <Lock className="w-3 h-3 text-muted" />
                </div>
              )}

              <span className="text-2xl leading-none">{badge.icon}</span>
              <p
                className={`font-sans font-bold text-xs ${
                  isEarned ? "text-foreground" : "text-muted"
                }`}
              >
                {badge.name}
              </p>
              <p className="font-sans text-[10px] text-muted leading-relaxed">
                {badge.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
