"use client";

/**
 * SkillRadarChart — Recharts-based radar for the 6 coaching feedback categories.
 *
 * Data wiring note:
 * The `currentSkills` values are currently derived server-side by aggregating
 * session completion scores with offsets (see progress/page.tsx skillScores).
 * When the coaching pipeline starts returning per-dimension scores (arrangement,
 * instrumentation, energy, rhythm, melody, transitions) those values should be
 * passed here directly rather than the aggregate approximation.
 *
 * The `previousSkills` prop is optional — when provided, a second pink dashed
 * polygon renders as a "before" overlay so producers can see improvement.
 */

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SkillPoint {
  axis: string;
  current: number;
  previous?: number;
}

interface SkillRadarChartProps {
  data: SkillPoint[];
  // When true the previous polygon renders (pink dashed overlay)
  showPrevious?: boolean;
}

// ─── Custom polar angle label ──────────────────────────────────────────────────

// Recharts passes this render prop for each axis label. We style it to match
// the brief: 12px, rgba(255,255,255,0.6), Bricolage Grotesque weight 500.
interface LabelProps {
  x: number;
  y: number;
  cx: number;
  cy: number;
  payload: { value: string };
}

function AxisLabel({ x, y, cx, cy, payload }: LabelProps) {
  // Push the label slightly further from the polygon vertex so it doesn't overlap.
  // We nudge it away from the chart center by 6px along the same radial direction.
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const nudge = 6;
  const lx = x + (dx / dist) * nudge;
  const ly = y + (dy / dist) * nudge;

  return (
    <text
      x={lx}
      y={ly}
      textAnchor="middle"
      dominantBaseline="middle"
      style={{
        fontSize: "12px",
        fontFamily: "var(--font-sans, sans-serif)",
        fontWeight: 500,
        fill: "rgba(255,255,255,0.6)",
      }}
    >
      {payload.value}
    </text>
  );
}

// ─── Custom vertex dot (current polygon) ──────────────────────────────────────

// 6px cyan circles with a subtle glow ring at each data vertex.
interface DotProps {
  cx?: number;
  cy?: number;
  index?: number;
}

function CurrentDot({ cx = 0, cy = 0 }: DotProps) {
  return (
    <g>
      {/* Glow ring behind the dot */}
      <circle
        cx={cx}
        cy={cy}
        r={9}
        fill="rgba(166, 236, 224, 0.15)"
      />
      {/* Solid dot */}
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill="#a6ece0"
        stroke="rgba(166, 236, 224, 0.4)"
        strokeWidth={2}
      />
    </g>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SkillRadarChart({
  data,
  showPrevious = false,
}: SkillRadarChartProps) {
  // Recharts RadarChart expects data as an array of objects where each key
  // matches the `dataKey` passed to <Radar>. We keep `axis` as the angle key.
  const hasPreviousData =
    showPrevious && data.some((d) => d.previous !== undefined);

  return (
    <div
      className="w-full"
      style={{
        // Drop-shadow filter applied to the SVG container so the cyan polygon
        // glows, matching the brief spec.
        filter: "drop-shadow(0 0 4px rgba(166, 236, 224, 0.35))",
      }}
    >
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart
          data={data}
          margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
        >
          {/* Background concentric grid polygons */}
          <PolarGrid
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={1}
            gridType="polygon"
          />

          {/* Axis labels */}
          <PolarAngleAxis
            dataKey="axis"
            tick={
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (props: any) => <AxisLabel {...props} />
            }
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1}
          />

          {/* Previous session polygon — pink dashed, no fill */}
          {hasPreviousData && (
            <Radar
              name="Previous"
              dataKey="previous"
              stroke="#ff6b9d"
              strokeWidth={1.5}
              strokeDasharray="4 2"
              fill="transparent"
              fillOpacity={0}
              // No dots on the previous polygon — cleaner layering
              dot={false}
              activeDot={false}
            />
          )}

          {/* Current session polygon — cyan with light fill */}
          <Radar
            name="Current"
            dataKey="current"
            stroke="#a6ece0"
            strokeWidth={2}
            fill="#a6ece0"
            fillOpacity={0.12}
            dot={(props) => <CurrentDot {...props} />}
            activeDot={{ r: 6, fill: "#a6ece0", stroke: "rgba(166,236,224,0.5)", strokeWidth: 3 }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
