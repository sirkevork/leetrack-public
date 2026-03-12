// Mini waveform / energy bar visualization extracted from TrackCard.
// Renders a small bar chart representing the track's energy over time.
// Accepts an optional curve array; falls back to a flat placeholder.

interface MiniWaveformProps {
  curve?: number[];
  // When true the bars highlight on hover (useful inside clickable cards)
  hoverable?: boolean;
  // Height of the bar chart container in px. Defaults to 32 (h-8).
  height?: number;
}

export default function MiniWaveform({
  curve,
  hoverable = true,
  height = 32,
}: MiniWaveformProps) {
  const style = { height: `${height}px` };

  if (!curve || curve.length === 0) {
    // Placeholder bars when no energy data is available
    return (
      <div className="flex items-end gap-px w-full" style={style}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm bg-muted/20"
            style={{ height: "40%" }}
          />
        ))}
      </div>
    );
  }

  const max = Math.max(...curve);
  // Cap at 40 bars so the card doesn't get cluttered with long tracks
  const normalized = curve.slice(0, 40).map((v) => (max > 0 ? v / max : 0));

  return (
    <div className="flex items-end gap-px w-full" style={style}>
      {normalized.map((v, i) => (
        <div
          key={i}
          className={`flex-1 rounded-sm bg-primary/40 ${hoverable ? "group-hover:bg-primary/70" : ""} transition-colors duration-200`}
          style={{ height: `${Math.max(10, v * 100)}%` }}
        />
      ))}
    </div>
  );
}
