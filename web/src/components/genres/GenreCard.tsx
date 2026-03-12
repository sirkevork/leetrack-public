import Link from "next/link";
import { Lock } from "lucide-react";

interface GenreCardProps {
  slug: string;
  name: string;
  bpmRange: [number, number];
  coreInstruments: string[];
  energyCurve?: number[];
  category?: string;
  isLocked: boolean;
}

// Maps genre category to the 3px top accent stripe colour.
// The colours intentionally differ from the primary token so each category
// has a distinct identity across the grid.
function getCategoryAccentColor(category?: string): string {
  switch (category) {
    case "Electronic":
      return "#00f0ff"; // cyan
    case "Hip Hop":
      return "#a855f7"; // violet
    case "Pop & R&B":
      return "#ec4899"; // pink
    case "Rock & Alt":
      return "#f97316"; // orange
    default:
      return "rgba(255,255,255,0.2)"; // muted white for World / Other
  }
}

// Renders a 60×20 SVG sparkline from up to 24 energy values.
// No axes, no fill — just the stroke line. Kept intentionally minimal.
function MiniSparkline({ curve }: { curve: number[] }) {
  if (!curve || curve.length === 0) return null;

  const W = 60;
  const H = 20;
  const max = Math.max(...curve, 1);
  // Downsample to at most 24 points so the card stays small
  const pts = curve.slice(0, 24);

  const points = pts
    .map((v, i) => {
      const x = pts.length === 1 ? W / 2 : (i / (pts.length - 1)) * W;
      // 2px padding top and bottom so the stroke doesn't clip
      const y = H - 2 - ((v / max) * (H - 4));
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Card for the genre library grid. Locked genres show a blurred overlay
// with a lock icon — free users are directed to /pricing on click.
export default function GenreCard({
  slug,
  name,
  bpmRange,
  coreInstruments,
  energyCurve,
  category,
  isLocked,
}: GenreCardProps) {
  const accentColor = getCategoryAccentColor(category);

  const cardBody = (
    <div className="relative bg-surface/30 border border-border-subtle rounded-2xl p-4 overflow-hidden">
      {/* 3px category accent stripe along the top */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ backgroundColor: accentColor }}
      />

      {/* Content — padded away from the stripe */}
      <div className="pt-1">
        <h3 className="font-sans font-semibold text-base text-foreground leading-tight mb-1">
          {name}
        </h3>
        <p className="font-mono text-[11px] text-muted mb-2">
          {bpmRange[0]}–{bpmRange[1]} BPM
        </p>

        {/* First 3 instrument pills */}
        <div className="flex flex-wrap gap-1 mb-3">
          {coreInstruments.slice(0, 3).map((inst, i) => (
            <span
              key={i}
              className="px-1.5 py-0.5 rounded border border-border-subtle font-mono text-[9px] text-muted truncate max-w-full"
            >
              {inst.split(" ").slice(0, 2).join(" ")}
            </span>
          ))}
        </div>

        {/* Mini sparkline energy curve */}
        {energyCurve && energyCurve.length > 0 && (
          <MiniSparkline curve={energyCurve} />
        )}
      </div>

      {/* Pro lock overlay — renders on top of fully-visible card content */}
      {isLocked && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center gap-1.5 cursor-not-allowed">
          <Lock size={16} className="text-muted" />
          <span className="font-mono text-[10px] uppercase border border-border-subtle rounded-full px-2 py-0.5 text-muted">
            Pro
          </span>
        </div>
      )}
    </div>
  );

  // Locked cards link to /pricing so free users know what to do.
  // Unlocked cards link straight to the genre detail page.
  if (isLocked) {
    return (
      <Link
        href="/pricing?reason=genre"
        className="block transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
        aria-label={`${name} — Pro plan required`}
      >
        {cardBody}
      </Link>
    );
  }

  return (
    <Link
      href={`/app/genres/${slug}`}
      className="block transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
    >
      {cardBody}
    </Link>
  );
}
