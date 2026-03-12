import { CheckCircle2 } from "lucide-react";

interface PastChallengeCardProps {
  title: string;
  description: string;
  badgeName: string | null;
  badgeIcon: string | null;
  completedAt: string;
}

export default function PastChallengeCard({
  title,
  description,
  badgeName,
  badgeIcon,
  completedAt,
}: PastChallengeCardProps) {
  const formattedDate = new Date(completedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-surface/40 border border-green-400/20 rounded-2xl p-4 flex items-start justify-between gap-4">
      {/* Left: icon + text */}
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-green-400/10 border border-green-400/30">
          <CheckCircle2 className="w-4 h-4 text-green-400" />
        </div>
        <div>
          <p className="font-sans font-bold text-foreground text-sm">
            {title}
          </p>
          <p className="font-sans text-xs text-muted mt-0.5 leading-relaxed">
            {description}
          </p>
          <p className="font-mono text-[10px] text-muted/60 mt-1.5 uppercase tracking-widest">
            Completed {formattedDate}
          </p>
        </div>
      </div>

      {/* Right: badge pill */}
      {badgeName && (
        <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-secondary/30 bg-secondary/10 font-mono text-[9px] uppercase tracking-wider text-secondary">
          {badgeIcon && (
            <span className="text-xs leading-none">{badgeIcon}</span>
          )}
          {badgeName}
        </div>
      )}
    </div>
  );
}
