"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, TrendingUp, CheckCircle2, Flame } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface StatCardData {
  label: string;
  sublabel: string;
  value: number;
  // When truthy the value is rendered as a percentage (e.g. "62%")
  isPercent?: boolean;
  // Text value override — used for non-numeric display (plan tier)
  textValue?: string;
  accentColor: string;  // Tailwind border-l color class
  accentHex: string;    // Raw hex for the left stripe div background
  trend?: number;       // Optional: positive = up, negative = down, 0 = flat
  trendLabel?: string;  // e.g. "from last month"
  icon: React.ElementType;
  iconColor: string;
}

interface StatsCardsProps {
  totalTracks: number;
  avgScore: number;
  finishedThisMonth: number;
  plan: "free" | "pro" | "studio";
  // Optional trend props — only rendered when provided (no fake data)
  trendTotalTracks?: number;
  trendAvgScore?: number;
  trendFinishedThisMonth?: number;
}

// ─── Easing helper ────────────────────────────────────────────────────────────

function easeOutQuad(t: number): number {
  return t * (2 - t);
}

// ─── Animated number hook ─────────────────────────────────────────────────────

// Counts from 0 to `target` over `duration` ms using easeOutQuad.
// Animates only once on mount. Returns the current display value.
function useCountUp(target: number, duration = 800): number {
  const [current, setCurrent] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    // Only animate numeric targets and only once
    if (hasAnimated.current || typeof target !== "number" || isNaN(target)) return;
    hasAnimated.current = true;

    let startTime: number | null = null;

    function frame(timestamp: number) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuad(progress);
      setCurrent(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }, [target, duration]);

  return current;
}

// ─── Single animated stat card ────────────────────────────────────────────────

interface SingleCardProps {
  card: StatCardData;
}

function StatCard({ card }: SingleCardProps) {
  const animatedValue = useCountUp(card.textValue ? 0 : card.value);

  const displayValue = card.textValue
    ? card.textValue
    : card.isPercent
    ? `${animatedValue}%`
    : animatedValue;

  const trendIsPositive = (card.trend ?? 0) > 0;
  const trendIsNegative = (card.trend ?? 0) < 0;
  const trendColor = trendIsPositive
    ? "text-[#2ed573]"
    : trendIsNegative
    ? "text-[#ff4757]"
    : "text-muted";
  const trendArrow = trendIsPositive ? "↑" : trendIsNegative ? "↓" : "→";
  const trendPrefix = trendIsPositive ? "+" : "";

  return (
    <div className="relative bg-surface/40 border border-border-subtle rounded-2xl p-5 overflow-hidden hover:bg-surface-hover transition-colors duration-150 group">
      {/* Left accent stripe — 3px wide, full height, positioned absolutely */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl"
        style={{ backgroundColor: card.accentHex }}
      />

      {/* Icon + label row */}
      <div className="flex items-center gap-2 mb-3">
        <card.icon className={`w-4 h-4 ${card.iconColor} shrink-0`} />
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted leading-none">
          {card.label}
        </p>
      </div>

      {/* Main value */}
      <p
        className="font-sans font-extrabold text-3xl text-foreground leading-none mb-1 tabular-nums"
        style={{
          // Numeric data values use monospace feel via font-variant-numeric
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {displayValue}
      </p>

      {/* Sublabel */}
      <p className="font-sans text-[11px] text-muted mb-3">{card.sublabel}</p>

      {/* Trend indicator — only renders when `trend` prop is provided */}
      {card.trend !== undefined && (
        <p className={`font-mono text-[10px] ${trendColor} leading-none`}>
          {trendPrefix}{card.trend} {trendArrow} {card.trendLabel ?? "from last period"}
        </p>
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function StatsCards({
  totalTracks,
  avgScore,
  finishedThisMonth,
  plan,
  trendTotalTracks,
  trendAvgScore,
  trendFinishedThisMonth,
}: StatsCardsProps) {
  const planLabel =
    plan === "studio" ? "Studio" : plan === "pro" ? "Pro" : "Free";

  // Plan card color — not score-related so uses brand hierarchy
  const planAccentHex =
    plan === "studio"
      ? "#ff3366"  // secondary / pink
      : plan === "pro"
      ? "#00f0ff"  // primary / cyan
      : "#8a8f98"; // muted grey for free tier

  const planIconColor =
    plan === "studio"
      ? "text-secondary"
      : plan === "pro"
      ? "text-primary"
      : "text-muted";

  const cards: StatCardData[] = [
    {
      label: "Tracks Uploaded",
      sublabel: "total in library",
      value: totalTracks,
      accentColor: "border-l-white/40",
      accentHex: "rgba(255,255,255,0.35)",
      trend: trendTotalTracks,
      trendLabel: "from last month",
      icon: Music2,
      iconColor: "text-muted",
    },
    {
      label: "Avg Score",
      sublabel: "completion this month",
      value: avgScore,
      isPercent: true,
      // Cyan accent — score widget always uses the primary brand color per brief
      accentColor: "border-l-primary",
      accentHex: "#00f0ff",
      trend: trendAvgScore,
      trendLabel: "from last month",
      icon: TrendingUp,
      iconColor: "text-primary",
    },
    {
      label: "Finished This Month",
      sublabel: "sessions scored 80%+",
      value: finishedThisMonth,
      accentColor: "border-l-[#2ed573]",
      accentHex: "#2ed573",
      trend: trendFinishedThisMonth,
      trendLabel: "from last month",
      icon: CheckCircle2,
      iconColor: "text-[#2ed573]",
    },
    {
      label: "Plan",
      sublabel: "current subscription",
      value: 0,
      textValue: planLabel,
      accentColor: "",
      accentHex: planAccentHex,
      // No trend for plan tier
      icon: Flame,
      iconColor: planIconColor,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((card) => (
        <StatCard key={card.label} card={card} />
      ))}
    </div>
  );
}
