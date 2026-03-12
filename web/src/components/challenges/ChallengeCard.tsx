import Link from "next/link";
import { Flame, Clock, CheckCircle2 } from "lucide-react";

interface ChallengeCardProps {
  id: string;
  title: string;
  description: string;
  rules: string[];
  constraints: string[];
  badgeName: string | null;
  badgeIcon: string | null;
  daysLeft: number | null;
  isCompleted: boolean;
  difficulty?: "easy" | "medium" | "hard";
}

const DIFFICULTY_STYLES: Record<"easy" | "medium" | "hard", string> = {
  easy: "text-green-400 bg-green-400/10 border-green-400/30",
  medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  hard: "text-orange-400 bg-orange-400/10 border-orange-400/30",
};

export default function ChallengeCard({
  id,
  title,
  description,
  rules,
  constraints,
  badgeName,
  badgeIcon,
  daysLeft,
  isCompleted,
  difficulty,
}: ChallengeCardProps) {
  return (
    <div className="bg-surface/40 border border-secondary/20 rounded-2xl p-6">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-sans font-bold text-xl text-foreground mb-1">
            {title}
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            {daysLeft !== null && (
              <div className="flex items-center gap-1.5 text-muted">
                <Clock className="w-3.5 h-3.5" />
                <span className="font-mono text-[10px] uppercase tracking-widest">
                  {daysLeft > 0 ? `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left` : "Ends today"}
                </span>
              </div>
            )}
            {difficulty && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${DIFFICULTY_STYLES[difficulty]}`}
              >
                {difficulty}
              </span>
            )}
          </div>
        </div>

        {badgeName && (
          <div className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 font-mono text-[10px] uppercase tracking-wider text-secondary">
            {badgeIcon && <span className="text-sm leading-none">{badgeIcon}</span>}
            {badgeName}
          </div>
        )}
      </div>

      {/* Description */}
      <p className="font-sans text-sm text-muted leading-relaxed mb-4">
        {description}
      </p>

      {/* Rules */}
      {rules && rules.length > 0 && (
        <div className="mb-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-2">
            Rules
          </p>
          <ul className="space-y-1">
            {rules.map((rule, i) => (
              <li
                key={i}
                className="flex items-start gap-2 font-sans text-sm text-foreground"
              >
                <span className="text-primary mt-0.5 text-xs">&#9670;</span>
                {rule}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Constraints */}
      {constraints && constraints.length > 0 && (
        <div className="mb-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-2">
            Constraints
          </p>
          <ul className="space-y-1">
            {constraints.map((constraint, i) => (
              <li
                key={i}
                className="flex items-start gap-2 font-sans text-sm text-foreground"
              >
                <span className="text-yellow-400 mt-0.5 text-xs">&#9670;</span>
                {constraint}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CTA */}
      <div className="flex items-center gap-3">
        {isCompleted ? (
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-400/10 border border-green-400/30 font-sans font-bold text-sm text-green-400">
            <CheckCircle2 className="w-4 h-4" />
            Challenge Complete
          </div>
        ) : (
          <Link
            href={`/app/new?challenge_id=${id}`}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
          >
            <Flame className="w-4 h-4" />
            Start Challenge
          </Link>
        )}
      </div>
    </div>
  );
}
