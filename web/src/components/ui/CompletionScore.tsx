"use client";

import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CompletionScoreProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

// ─── Constants ────────────────────────────────────────────────────────────────

// 240-degree arc: gap of 120 degrees sits at the bottom.
// We start the arc at 150deg from 12 o'clock (= 8 o'clock position).
// SVG rotation to place arc start at 150deg: rotate(-90 + 150) = rotate(60deg)
// But it's cleaner to use strokeDasharray trick with a fixed rotation.
const ARC_DEGREES = 240;

const SIZE_MAP: Record<NonNullable<CompletionScoreProps["size"]>, number> = {
  sm: 48,
  md: 80,
  lg: 120,
};

const STROKE_WIDTH_MAP: Record<NonNullable<CompletionScoreProps["size"]>, number> = {
  sm: 4,
  md: 6,
  lg: 8,
};

const SCORE_FONT_MAP: Record<NonNullable<CompletionScoreProps["size"]>, string> = {
  sm: "11px",
  md: "18px",
  lg: "28px",
};

const LABEL_FONT_MAP: Record<NonNullable<CompletionScoreProps["size"]>, string> = {
  sm: "8px",
  md: "10px",
  lg: "11px",
};

// ─── Color helper ─────────────────────────────────────────────────────────────

function getScoreColor(score: number): string {
  if (score >= 100) return "#00f0ff";
  if (score >= 90) return "#00f0ff";
  if (score >= 70) return "#2ed573";
  if (score >= 50) return "#c8d62b";
  if (score >= 25) return "#ffa502";
  return "#ff4757";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CompletionScore({
  score,
  size = "md",
}: CompletionScoreProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const color = getScoreColor(clampedScore);

  const svgSize = SIZE_MAP[size];
  const strokeWidth = STROKE_WIDTH_MAP[size];

  // The circle radius accounts for stroke so the arc doesn't clip.
  const cx = svgSize / 2;
  const cy = svgSize / 2;
  const radius = (svgSize - strokeWidth * 2) / 2;

  // Full circumference of the circle.
  const fullCircumference = 2 * Math.PI * radius;

  // The arc we want to draw is 240 degrees of the full 360.
  // strokeDasharray = [arc length we want to show, rest of circumference]
  // We always set the dash to the full arc length (240/360 of circumference),
  // and animate the dashoffset from the full arc length (hidden) down to
  // the portion representing the score.
  const arcLength = (ARC_DEGREES / 360) * fullCircumference;
  // The "gap" portion fills the remaining 120 degrees — we paint it transparent.
  const gapLength = fullCircumference - arcLength;

  // The filled portion of the arc for the current score.
  const fillLength = (clampedScore / 100) * arcLength;

  // We want the arc to start at the 8 o'clock position.
  // Default SVG 0deg is at 3 o'clock. To start at 8 o'clock (150deg from 12 = 240deg from 3):
  // rotate the SVG circle by (150 - 90) = ... simpler: 8 o'clock = 210deg from 3 o'clock.
  // rotation = -90 + 150 = 60deg is wrong. Let's reason directly:
  // 12 o'clock = top = -90deg in SVG coords (SVG y increases downward).
  // 8 o'clock = 12 o'clock - 120deg going clockwise... actually 8 o'clock is 120deg
  // counterclockwise from 12, which means in SVG's clockwise system it's at 360-120=240deg
  // from 3 o'clock, or equivalently -90 + (360-120) - 360 = 150deg from default.
  // The simplest: rotate the circle so the arc gap sits squarely at the bottom.
  // Gap is 120deg. Bottom is 90deg (6 o'clock). We want the gap centered at 6 o'clock,
  // so the gap runs from 30deg to 150deg past 6 o'clock, i.e., from (90-60)=30deg to
  // (90+60)=150deg... in standard math angles. In SVG (clockwise from 3 o'clock):
  // rotate = 90 + 60 = 150deg. So transform: rotate(150deg) on the circle.
  const ROTATION_DEG = 150;

  // Mount animation: we animate dashoffset from arcLength (fully hidden) to
  // (arcLength - fillLength) (correct filled state).
  const [animated, setAnimated] = useState(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;
    // Small rAF delay so the initial paint with dashoffset=arcLength renders first.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAnimated(true);
      });
    });
  }, []);

  // dashoffset: when offset = arcLength, nothing is drawn.
  // When offset = arcLength - fillLength, the fill portion is drawn.
  const targetOffset = arcLength - fillLength;
  const dashOffset = animated ? targetOffset : arcLength;

  const isComplete = clampedScore === 100;
  const showLabel = size !== "sm";

  // Unique ID for the filter so multiple instances on one page don't clash.
  const filterId = `score-glow-${svgSize}`;
  const shimmerId = `score-shimmer-${svgSize}`;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: size === "lg" ? "6px" : "4px",
      }}
    >
      {/* Inject keyframes for the 100% shimmer and for the glow pulse */}
      <style>{`
        @keyframes leetrack-shimmer-rotate {
          from { transform-origin: ${cx}px ${cy}px; transform: rotate(0deg); }
          to   { transform-origin: ${cx}px ${cy}px; transform: rotate(360deg); }
        }
        @keyframes leetrack-glow-burst {
          0%   { opacity: 0; }
          20%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>

      <div style={{ position: "relative", width: svgSize, height: svgSize }}>
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          overflow="visible"
          aria-label={`Completion score: ${clampedScore}%`}
          role="img"
        >
          <defs>
            {/* Glow filter for the fill arc's leading edge */}
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Gold gradient for 100% shimmer spot */}
            {isComplete && (
              <radialGradient id={shimmerId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffd700" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ffd700" stopOpacity="0" />
              </radialGradient>
            )}
          </defs>

          {/* ── Background track arc ── */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${gapLength}`}
            strokeLinecap="round"
            style={{
              transform: `rotate(${ROTATION_DEG}deg)`,
              transformOrigin: `${cx}px ${cy}px`,
            }}
          />

          {/* ── Fill arc ── */}
          {clampedScore > 0 && (
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              // Total dash array: arc portion + gap portion (gap is transparent because stroke is none there)
              strokeDasharray={`${arcLength} ${gapLength}`}
              strokeDashoffset={dashOffset}
              filter={`url(#${filterId})`}
              style={{
                transform: `rotate(${ROTATION_DEG}deg)`,
                transformOrigin: `${cx}px ${cy}px`,
                transition: animated
                  ? `stroke-dashoffset 1.4s cubic-bezier(0.34, 1.56, 0.64, 1),
                     stroke 0.6s ease`
                  : "none",
                filter: `drop-shadow(0 0 ${strokeWidth / 2}px ${color}cc)`,
              }}
            />
          )}

          {/* ── 100% gold shimmer spot ── */}
          {isComplete && animated && (
            <circle
              cx={cx}
              cy={cy - radius}
              r={strokeWidth * 2}
              fill={`url(#${shimmerId})`}
              style={{
                transformOrigin: `${cx}px ${cy}px`,
                animation: "leetrack-shimmer-rotate 2s linear 0.1s 1 forwards",
              }}
            />
          )}
        </svg>

        {/* ── Center text ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            // Shift center slightly upward because the arc gap is at the bottom,
            // so optical center of the arc is a touch above geometric center.
            marginTop: size === "lg" ? "-6px" : size === "md" ? "-4px" : "-2px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-bricolage), sans-serif",
              fontWeight: 800,
              fontSize: SCORE_FONT_MAP[size],
              lineHeight: 1,
              color: color,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.02em",
            }}
          >
            {clampedScore}%
          </span>

          {showLabel && (
            <span
              style={{
                fontFamily: "var(--font-bricolage), sans-serif",
                fontWeight: 400,
                fontSize: LABEL_FONT_MAP[size],
                lineHeight: 1,
                marginTop: size === "lg" ? "5px" : "4px",
                color: "var(--muted-color, #8a8f98)",
                textTransform: "uppercase",
                letterSpacing: "0.10em",
                whiteSpace: "nowrap",
              }}
            >
              Complete
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
