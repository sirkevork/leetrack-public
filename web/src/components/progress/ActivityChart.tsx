"use client";

/**
 * ActivityChart — Recharts grouped BarChart showing monthly upload vs. finished counts.
 *
 * Rendered below the existing progress content as a standalone section.
 * Data is fetched server-side in progress/page.tsx and passed as a prop.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ActivityDataPoint {
  month: string;
  uploaded: number;
  finished: number;
}

interface ActivityChartProps {
  data: ActivityDataPoint[];
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const uploaded = payload.find((p) => p.name === "uploaded")?.value ?? 0;
  const finished = payload.find((p) => p.name === "finished")?.value ?? 0;

  return (
    <div
      style={{
        background: "rgba(10, 10, 20, 0.95)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "10px",
        padding: "10px 14px",
      }}
    >
      <p
        style={{
          fontFamily: "monospace",
          fontSize: "10px",
          color: "rgba(255,255,255,0.4)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom: "6px",
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontFamily: "monospace",
          fontSize: "12px",
          color: "rgba(255,255,255,0.6)",
          marginBottom: "2px",
        }}
      >
        Uploaded: {uploaded}
      </p>
      <p
        style={{
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#00f0ff",
        }}
      >
        Finished: {finished}
      </p>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ActivityChart({ data }: ActivityChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        style={{ height: 180 }}
        className="flex items-center justify-center text-muted/40 font-sans text-sm"
      >
        No data yet
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart
          data={data}
          barCategoryGap="30%"
          barGap={3}
          margin={{ top: 4, right: 4, bottom: 4, left: -16 }}
        >
          {/* No CartesianGrid per spec */}

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 11,
              fontFamily: "monospace",
              fill: "rgba(255,255,255,0.4)",
            }}
          />

          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 11,
              fontFamily: "monospace",
              fill: "rgba(255,255,255,0.4)",
            }}
            width={28}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
          />

          {/* Uploaded — muted */}
          <Bar
            dataKey="uploaded"
            name="uploaded"
            fill="rgba(255,255,255,0.15)"
            radius={[3, 3, 0, 0]}
          />

          {/* Finished — primary cyan */}
          <Bar
            dataKey="finished"
            name="finished"
            fill="#00f0ff"
            radius={[3, 3, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-2 justify-center">
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-2.5 h-2.5 rounded-sm"
            style={{ background: "rgba(255,255,255,0.15)" }}
          />
          <span className="font-mono text-[11px] text-muted/60">Uploaded</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-2.5 h-2.5 rounded-sm"
            style={{ background: "#00f0ff" }}
          />
          <span className="font-mono text-[11px] text-muted/60">Finished</span>
        </div>
      </div>
    </div>
  );
}
