// Score progression chart for a single track's coaching history.
// Uses inline SVG so it works as a server component with no client-side deps.

interface ScoreDataPoint {
  date: string;
  score: number;
}

interface ScoreChartProps {
  sessions: ScoreDataPoint[];
}

// Color thresholds matching CompletionScore component
function getScoreColor(score: number): string {
  if (score >= 90) return "rgba(166,236,224,0.9)";
  if (score >= 70) return "rgba(46,213,115,0.9)";
  if (score >= 50) return "rgba(200,214,43,0.9)";
  if (score >= 25) return "rgba(255,165,2,0.9)";
  return "rgba(255,71,87,0.9)";
}

export default function ScoreChart({ sessions }: ScoreChartProps) {
  if (sessions.length === 0) return null;

  const chartWidth = sessions.length * 60;
  const chartHeight = 100;

  // Build SVG polyline points, mapping score 0–100 into the chart height
  const points = sessions
    .map((s, i) => {
      const x = i * 60 + 30;
      // Leave 4px padding at top so dots don't clip
      const y = chartHeight - (s.score / 100) * (chartHeight - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="relative">
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-right pr-2">
        {[100, 75, 50, 25, 0].map((v) => (
          <span key={v} className="font-mono text-[9px] text-muted/60 leading-none">
            {v}
          </span>
        ))}
      </div>

      {/* Chart area */}
      <div className="ml-7 relative h-32">
        <svg
          className="w-full h-full"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
        >
          {/* Horizontal grid lines at 25%, 50%, 75% */}
          {[25, 50, 75].map((v) => (
            <line
              key={v}
              x1="0"
              y1={chartHeight - (v / 100) * (chartHeight - 8) - 4}
              x2={chartWidth}
              y2={chartHeight - (v / 100) * (chartHeight - 8) - 4}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}

          {/* Score line — primary color */}
          <polyline
            points={points}
            fill="none"
            stroke="rgba(166,236,224,0.6)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data dots with score-based threshold color */}
          {sessions.map((s, i) => {
            const x = i * 60 + 30;
            const y = chartHeight - (s.score / 100) * (chartHeight - 8) - 4;
            const color = getScoreColor(s.score);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4"
                fill={color}
                style={{ filter: `drop-shadow(0 0 3px ${color})` }}
              />
            );
          })}
        </svg>

        {/* X-axis session labels */}
        <div className="flex mt-1" style={{ width: "100%" }}>
          {sessions.map((s, i) => (
            <div
              key={i}
              className="text-center"
              style={{ width: `${100 / sessions.length}%` }}
            >
              <span className="font-mono text-[8px] text-muted/60 leading-none block">
                S{i + 1}
              </span>
              <span className="font-mono text-[7px] text-muted/40 leading-none block">
                {s.date}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
