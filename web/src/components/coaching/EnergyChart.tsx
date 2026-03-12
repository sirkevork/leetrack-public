"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { GENRES } from "@/data/genres";

interface EnergyChartProps {
  energyCurve: number[] | string;
  // Accepts either the genre slug ("deep-house") or the display name ("Deep House")
  genreSlug?: string;
}

// Normalise an array of numbers to the 0–1 range so the two series
// are always comparable regardless of their original scales.
function normalise(values: number[]): number[] {
  const max = Math.max(...values, 1e-9);
  return values.map((v) => parseFloat((v / max).toFixed(3)));
}

// Resample `source` to `targetLength` via linear interpolation so the two
// series share the same number of data points on the chart.
function resample(source: number[], targetLength: number): number[] {
  if (source.length === targetLength) return source;
  if (source.length === 0 || targetLength === 0) return [];
  return Array.from({ length: targetLength }, (_, i) => {
    const t = (i / (targetLength - 1)) * (source.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(lo + 1, source.length - 1);
    return source[lo] + (source[hi] - source[lo]) * (t - lo);
  });
}

export default function EnergyChart({ energyCurve, genreSlug }: EnergyChartProps) {
  // Accept stringified JSON from Supabase
  let parsedCurve: number[] = [];
  try {
    parsedCurve =
      typeof energyCurve === "string" ? JSON.parse(energyCurve) : energyCurve;
    if (!Array.isArray(parsedCurve)) parsedCurve = [];
  } catch {
    parsedCurve = [];
  }

  if (parsedCurve.length === 0) return null;

  const normTrack = normalise(parsedCurve);

  // Look up the genre reference curve (optional).
  // Match by slug first, then fall back to a case-insensitive name match so
  // both "deep-house" and "Deep House" resolve correctly.
  const genreData = genreSlug
    ? GENRES.find(
        (g) =>
          g.slug === genreSlug ||
          g.name.toLowerCase() === genreSlug.toLowerCase()
      )
    : undefined;
  const normRef =
    genreData && genreData.energyCurve.length > 0
      ? normalise(resample(genreData.energyCurve, normTrack.length))
      : null;

  const chartData = normTrack.map((energy, i) => ({
    time: `${i * 5}s`,
    energy,
    ...(normRef ? { reference: parseFloat(normRef[i].toFixed(3)) } : {}),
  }));

  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted mb-2">
        Energy Curve
        {genreData && (
          <span className="ml-2 font-normal normal-case text-muted/50">
            — vs {genreData.name} reference
          </span>
        )}
      </p>

      <div className="w-full h-28" style={{ filter: "drop-shadow(0px 0px 6px color-mix(in srgb,var(--primary) 40%,transparent))" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <defs>
              <linearGradient id="ecTrack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ecRef" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--muted)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--muted)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="time"
              stroke="var(--muted)"
              fontSize={9}
              tickLine={false}
              axisLine={false}
              dy={4}
              fontFamily="var(--font-mono)"
              interval={Math.max(1, Math.floor(parsedCurve.length / 8) - 1)}
            />
            <YAxis
              stroke="var(--muted)"
              fontSize={9}
              tickLine={false}
              axisLine={false}
              domain={[0, 1]}
              tickFormatter={(v) => v.toFixed(1)}
              fontFamily="var(--font-mono)"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(21,23,30,0.9)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "10px",
                color: "#ededed",
                boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                backdropFilter: "blur(8px)",
                fontFamily: "var(--font-sans)",
                fontSize: "11px",
              }}
              itemStyle={{ fontWeight: "bold" }}
              labelStyle={{
                color: "var(--muted)",
                marginBottom: "2px",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
              formatter={(value, name) => [
                typeof value === "number" ? value.toFixed(2) : String(value ?? ""),
                name === "energy" ? "Your track" : `${genreData?.name ?? "Reference"}`,
              ]}
            />
            {normRef && (
              <Area
                type="monotone"
                dataKey="reference"
                stroke="var(--muted)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                fillOpacity={1}
                fill="url(#ecRef)"
                dot={false}
                activeDot={false}
                animationDuration={1200}
              />
            )}
            <Area
              type="monotone"
              dataKey="energy"
              stroke="var(--primary)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#ecTrack)"
              dot={false}
              activeDot={{ r: 4, fill: "var(--primary)", stroke: "#15171e", strokeWidth: 2 }}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}