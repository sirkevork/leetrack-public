"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, ListChecks } from "lucide-react";

interface Suggestion {
  priority: number;
  action: string;
  daw_steps?: string;
  impact?: string;
}

interface SuggestionsQueueProps {
  suggestions: Suggestion[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Priority dot
// Priority 1 = red, 2 = amber, 3+ = yellow
// ─────────────────────────────────────────────────────────────────────────────
function PriorityDot({ priority }: { priority: number }) {
  let color = "#c8d62b"; // yellow — priority 3+
  if (priority === 1) color = "#ff4757";
  else if (priority === 2) color = "#ffa502";

  return (
    <span
      className="shrink-0 rounded-full inline-block"
      style={{ width: 8, height: 8, background: color }}
      aria-label={`Priority ${priority}`}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Impact chip
// Maps known `impact` values to a styled chip. Falls back to a neutral chip
// for unknown values. Only rendered when `impact` field is present.
// ─────────────────────────────────────────────────────────────────────────────
function ImpactChip({ impact }: { impact: string }) {
  const impactStr = typeof impact === "string" ? impact : typeof impact === "object" && impact !== null ? JSON.stringify(impact) : String(impact || "");
  const normalized = impactStr.toLowerCase();

  let chipClass =
    "border-border-subtle/60 bg-white/[0.04] text-muted/70"; // default neutral
  let label = impactStr;

  if (
    normalized.includes("high impact") ||
    normalized === "high"
  ) {
    chipClass = "border-cyan-500/30 bg-cyan-500/10 text-cyan-400";
    label = "High Impact";
  } else if (
    normalized.includes("quick win") ||
    normalized === "quick"
  ) {
    chipClass = "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    label = "Quick Win";
  } else if (
    normalized.includes("missing") ||
    normalized === "section"
  ) {
    chipClass = "border-pink-500/30 bg-pink-500/10 text-pink-400";
    label = "Missing Section";
  }

  return (
    <span
      className={`inline-flex items-center shrink-0 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-widest font-mono ${chipClass}`}
    >
      {label}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DAW instruction block
// Styled as a code-block container — only rendered when daw_steps is present
// ─────────────────────────────────────────────────────────────────────────────
function DawBlock({ steps }: { steps: string }) {
  const stepsStr = typeof steps === "string" ? steps : typeof steps === "object" && steps !== null ? ((steps as any).description || JSON.stringify(steps)) : String(steps || "");

  return (
    <div className="bg-background border-l-4 border-primary rounded-r-md p-3 font-mono text-sm text-primary/90 mt-2 leading-relaxed">
      <p className="text-[9px] font-bold uppercase tracking-widest text-primary/50 mb-1.5">
        DAW Instructions
      </p>
      <p className="text-xs text-primary/80 leading-relaxed whitespace-pre-wrap">
        {stepsStr}
      </p>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// SuggestionsQueue — exported component
// ─────────────────────────────────────────────────────────────────────────────
export default function SuggestionsQueue({ suggestions }: SuggestionsQueueProps) {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggleChecked = (index: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleExpanded = (index: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const sorted = [...suggestions].sort((a, b) => (a.priority || 99) - (b.priority || 99));
  const completedCount = checked.size;

  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ListChecks className="w-10 h-10 text-muted/30 mb-4" />
        <p className="text-muted text-sm font-sans">
          Your action items will appear here after coaching.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Progress header */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted font-mono uppercase tracking-widest">
          {completedCount}/{sorted.length} completed
        </p>
        <div className="w-32 h-1.5 rounded-full bg-border-subtle overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / sorted.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Suggestion items */}
      <div className="flex flex-col gap-2">
        {sorted.map((suggestion, i) => {
          const isChecked = checked.has(i);
          const isExpanded = expanded.has(i);
          // Only show expand toggle if there are DAW steps to expand into.
          // The impact field is now shown inline as a chip — no need to expand for it.
          const hasExpandableContent = !!suggestion.daw_steps;

          return (
            <div
              key={i}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                isChecked
                  ? "border-border-subtle/50 bg-surface/10 opacity-60"
                  : "border-border-subtle bg-surface/30 hover:border-primary/20"
              }`}
            >
              {/* Main row */}
              <div className="flex items-start gap-3 px-4 py-3">
                {/* Checkbox */}
                <button
                  onClick={() => toggleChecked(i)}
                  className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    isChecked
                      ? "bg-primary border-primary"
                      : "border-border-subtle hover:border-primary/50"
                  }`}
                  aria-label={isChecked ? "Mark incomplete" : "Mark complete"}
                >
                  {isChecked && (
                    <svg
                      className="w-3 h-3 text-background"
                      fill="none"
                      viewBox="0 0 12 12"
                    >
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                {/* Priority dot (replaces the old text badge) */}
                <span className="shrink-0 mt-[7px]">
                  <PriorityDot priority={suggestion.priority || i + 1} />
                </span>

                {/* Content: impact chip + action text */}
                <div className="flex-1 flex flex-col gap-1.5">
                  {/* Impact chip — only rendered when field is present */}
                  {suggestion.impact && (
                    <ImpactChip impact={suggestion.impact} />
                  )}

                  <p
                    className={`text-sm font-sans leading-relaxed ${
                      isChecked ? "line-through text-muted" : "text-foreground"
                    }`}
                  >
                    {suggestion.action}
                  </p>
                </div>

                {/* Expand toggle — only shown when DAW steps exist */}
                {hasExpandableContent && (
                  <button
                    onClick={() => toggleExpanded(i)}
                    className="shrink-0 p-0.5 text-muted hover:text-foreground transition-colors mt-0.5"
                    aria-label={isExpanded ? "Collapse DAW instructions" : "Expand DAW instructions"}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Expanded DAW instruction block */}
              {isExpanded && suggestion.daw_steps && (
                <div className="border-t border-border-subtle/50 px-4 pb-4">
                  <DawBlock steps={suggestion.daw_steps} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
