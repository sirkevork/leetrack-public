"use client";

import { useState } from "react";
import { GitCompare } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Session {
  id: string;
  created_at: string;
  completion_score: number | null;
  coaching_data: Record<string, any> | null;
}

interface SnapshotCompareProps {
  sessions: Session[]; // ordered oldest-first
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getSuggestions(coachingData: Record<string, any> | null): string[] {
  if (!coachingData) return [];
  if (Array.isArray(coachingData.whats_next)) return coachingData.whats_next;
  if (Array.isArray(coachingData.suggestions)) {
    return coachingData.suggestions
      .map((s: any) => (typeof s === "string" ? s : s.action || s.text || ""))
      .filter(Boolean);
  }
  return [];
}

/**
 * Returns per-section arrangement feedback as a map of sectionName → text.
 * Handles both coaching_data.sections (array) and coaching_data.section_feedback (object).
 */
function getSectionFeedback(
  coachingData: Record<string, any> | null
): Record<string, string> {
  if (!coachingData) return {};

  // Array of section objects with .name + .feedback.arrangement
  if (Array.isArray(coachingData.sections)) {
    const result: Record<string, string> = {};
    for (const section of coachingData.sections) {
      const name = section.name || section.title;
      const text =
        section.feedback?.arrangement ||
        section.arrangement ||
        section.feedback?.overview ||
        "";
      if (name && text) result[name] = text;
    }
    return result;
  }

  // Object keyed by section name
  if (
    coachingData.section_feedback &&
    typeof coachingData.section_feedback === "object"
  ) {
    const result: Record<string, string> = {};
    for (const [key, val] of Object.entries(coachingData.section_feedback)) {
      const text =
        typeof val === "string"
          ? val
          : (val as any)?.arrangement || (val as any)?.feedback || "";
      if (text) result[key] = text;
    }
    return result;
  }

  return {};
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SnapshotCompare({ sessions }: SnapshotCompareProps) {
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(sessions.length - 1);

  const leftSession = sessions[leftIndex];
  const rightSession = sessions[rightIndex];

  const leftScore = leftSession.completion_score ?? 0;
  const rightScore = rightSession.completion_score ?? 0;
  const delta = rightScore - leftScore;

  const deltaColor =
    delta > 0
      ? "text-primary"
      : delta < 0
        ? "text-orange-400"
        : "text-muted";

  const deltaLabel =
    delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : "no change";

  // Suggestions diff
  const leftSuggestions = getSuggestions(leftSession.coaching_data);
  const rightSuggestions = getSuggestions(rightSession.coaching_data);

  const leftSet = new Set(leftSuggestions);
  const rightSet = new Set(rightSuggestions);

  const newSuggestions = rightSuggestions.filter((s) => !leftSet.has(s));
  const resolvedSuggestions = leftSuggestions.filter((s) => !rightSet.has(s));
  const hasSuggestionChanges =
    newSuggestions.length > 0 || resolvedSuggestions.length > 0;

  // Section changes
  const leftSections = getSectionFeedback(leftSession.coaching_data);
  const rightSections = getSectionFeedback(rightSession.coaching_data);

  const allSectionNames = Array.from(
    new Set([...Object.keys(leftSections), ...Object.keys(rightSections)])
  );

  const changedSections = allSectionNames.filter((name) => {
    const leftText = leftSections[name] || "";
    const rightText = rightSections[name] || "";
    return leftText !== rightText && (leftText || rightText);
  });

  return (
    <div className="bg-surface/20 border border-border-subtle rounded-2xl p-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <GitCompare className="w-4 h-4 text-primary" />
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
          Compare Snapshots
        </h2>
      </div>

      {/* Session selector row */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={leftIndex}
          onChange={(e) => setLeftIndex(Number(e.target.value))}
          className="flex-1 bg-surface border border-border-subtle rounded-lg px-3 py-1.5 text-sm text-foreground font-mono focus-visible:outline-none focus:ring-1 focus:ring-primary/40 transition-shadow"
        >
          {sessions.map((session, i) => (
            <option key={session.id} value={i} disabled={i === rightIndex}>
              Session {i + 1} — {formatDate(session.created_at)} (
              {session.completion_score ?? 0}%)
            </option>
          ))}
        </select>

        <span className="font-mono text-xs text-muted shrink-0">vs</span>

        <select
          value={rightIndex}
          onChange={(e) => setRightIndex(Number(e.target.value))}
          className="flex-1 bg-surface border border-border-subtle rounded-lg px-3 py-1.5 text-sm text-foreground font-mono focus-visible:outline-none focus:ring-1 focus:ring-primary/40 transition-shadow"
        >
          {sessions.map((session, i) => (
            <option key={session.id} value={i} disabled={i === leftIndex}>
              Session {i + 1} — {formatDate(session.created_at)} (
              {session.completion_score ?? 0}%)
            </option>
          ))}
        </select>
      </div>

      {/* Score delta */}
      <div className="bg-surface/30 rounded-xl border border-border-subtle p-4 flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] text-muted uppercase tracking-widest mb-1">
            Score Change
          </p>
          <p className="font-sans font-bold text-foreground text-sm">
            <span className="text-muted">{leftScore}%</span>
            <span className="text-muted mx-2">→</span>
            <span className="text-foreground">{rightScore}%</span>
          </p>
        </div>
        <div className="text-right">
          <p className={`font-mono font-bold text-lg ${deltaColor}`}>
            {deltaLabel}
          </p>
          <p className="font-mono text-[9px] text-muted uppercase tracking-widest">
            completion
          </p>
        </div>
      </div>

      {/* Suggestions diff */}
      <div className="border-t border-border-subtle pt-4 mt-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-3">
          Suggestion Changes
        </p>

        {!hasSuggestionChanges ? (
          <p className="text-sm text-muted italic">
            No suggestion changes between these two sessions.
          </p>
        ) : (
          <div className="space-y-2">
            {newSuggestions.map((suggestion, i) => (
              <div key={`new-${i}`} className="flex items-start gap-2">
                <span className="bg-primary/15 text-primary text-[9px] font-mono rounded-full px-1.5 py-0.5 border border-primary/30 shrink-0 mt-0.5">
                  NEW
                </span>
                <p className="text-sm text-foreground leading-snug">
                  {suggestion}
                </p>
              </div>
            ))}
            {resolvedSuggestions.map((suggestion, i) => (
              <div key={`resolved-${i}`} className="flex items-start gap-2">
                <span className="bg-muted/15 text-muted text-[9px] font-mono rounded-full px-1.5 py-0.5 border border-border-subtle shrink-0 mt-0.5">
                  DONE
                </span>
                <p className="text-sm text-muted line-through leading-snug">
                  {suggestion}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section text diff — only rendered when there are changes */}
      {changedSections.length > 0 && (
        <div className="border-t border-border-subtle pt-4 mt-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-3">
            Section Feedback Changes
          </p>

          <div className="space-y-3">
            {changedSections.map((name) => {
              const oldText = leftSections[name] || "";
              const newText = rightSections[name] || "";
              return (
                <div key={name}>
                  <p className="font-mono text-xs text-muted uppercase mb-1.5">
                    {name}
                  </p>
                  {oldText && (
                    <p className="text-xs text-muted/60 italic mb-1 leading-snug">
                      {truncate(oldText, 100)}
                    </p>
                  )}
                  {newText && (
                    <p className="text-xs text-foreground leading-snug">
                      {truncate(newText, 100)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
