import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";

interface ChallengeCardProps {
  title: string;
  description: string;
  endsAt?: string | null;
}

// Compact challenge preview shown on the dashboard.
// Links through to /app/challenges for full detail.
export default function ChallengeCard({ title, description, endsAt }: ChallengeCardProps) {
  const endLabel = endsAt
    ? new Date(endsAt).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div className="bg-surface/40 border border-secondary/20 rounded-2xl p-5 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="w-9 h-9 rounded-xl bg-secondary/10 border border-secondary/30 flex items-center justify-center shrink-0 mt-0.5">
          <Flame className="w-4 h-4 text-secondary" />
        </div>

        {/* Content */}
        <div>
          <p className="font-sans font-bold text-foreground mb-1">{title}</p>
          <p className="font-sans text-sm text-muted max-w-lg">{description}</p>
          {endLabel && (
            <p className="font-mono text-[10px] text-muted/60 mt-2 uppercase tracking-widest">
              Ends {endLabel}
            </p>
          )}
        </div>
      </div>

      {/* CTA */}
      <Link
        href="/app/challenges"
        className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full border border-secondary/30 text-secondary font-sans font-bold text-xs hover:bg-secondary/10 transition-colors"
      >
        View
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
