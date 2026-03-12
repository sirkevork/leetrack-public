// SVG-based energy curve for a genre's typical energy flow.
// Uses raw SVG so this can be a server component (no client JS needed).

interface ReferenceEnergyCurveProps {
  curve: number[];
}

export default function ReferenceEnergyCurve({ curve }: ReferenceEnergyCurveProps) {
  if (!curve || curve.length === 0) return null;

  const max = Math.max(...curve, 1);
  const width = curve.length * 12;
  const height = 60;

  // Build polyline points from normalized values
  const points = curve
    .map((v, i) => {
      const x = i * 12 + 6;
      // Keep 4px padding so the line doesn't hit the SVG edge
      const y = height - ((v / max) * (height - 8)) - 4;
      return `${x},${y}`;
    })
    .join(" ");

  // Build filled area by closing the path at the bottom
  const areaPoints =
    points +
    ` ${(curve.length - 1) * 12 + 6},${height} 6,${height}`;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-14"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="energyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(166,236,224,0.35)" />
            <stop offset="100%" stopColor="rgba(166,236,224,0)" />
          </linearGradient>
        </defs>

        {/* Filled area under the curve */}
        <polygon
          points={areaPoints}
          fill="url(#energyGradient)"
        />

        {/* The curve line itself */}
        <polyline
          points={points}
          fill="none"
          stroke="rgba(166,236,224,0.75)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex justify-between mt-1">
        <span className="font-mono text-[9px] text-muted/60">Start</span>
        <span className="font-mono text-[9px] text-muted/40">Energy over time</span>
        <span className="font-mono text-[9px] text-muted/60">End</span>
      </div>
    </div>
  );
}
