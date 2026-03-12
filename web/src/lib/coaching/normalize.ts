/**
 * Normalizes coaching output from the Python pipeline (Phase 5 shape)
 * into the frontend sessions.coaching_data schema.
 */
export function normalizeCoachingOutput(
  coaching: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  if (!coaching) {
    return {
      completion_score: 50,
      overall_summary: "Analysis complete.",
      sections: [],
      suggestions: [],
      missing_elements: [],
      strengths: [],
    };
  }

  if (coaching.overall_summary) {
    return coaching;
  }

  const overview = (coaching.track_overview || {}) as Record<string, unknown>;
  const sectionsOut: Record<string, unknown>[] = [];

  for (const sec of (coaching.sections as Record<string, unknown>[]) || []) {
    if (!sec || typeof sec !== "object") continue;
    const fb = (sec.feedback || {}) as Record<string, unknown>;
    sectionsOut.push({
      name: sec.name || "Section",
      timestamp_start: sec.timestamp_start || sec.start_time || "0:00",
      timestamp_end: sec.timestamp_end || sec.end_time || "0:00",
      arrangement: fb.arrangement || sec.arrangement || "",
      instrumentation: fb.instrumentation || sec.instrumentation || "",
      energy: fb.energy_dynamics || sec.energy || "",
      rhythm: fb.rhythm_groove || sec.rhythm || "",
      melody_harmony: fb.melody_harmony || "",
      transitions: fb.transitions || "",
    });
  }

  let suggestions: Record<string, unknown>[] = [];
  if (Array.isArray(coaching.suggestions) && coaching.suggestions.length) {
    suggestions = coaching.suggestions as Record<string, unknown>[];
  } else {
    suggestions = ((coaching.whats_next as unknown[]) || []).map((action, i) => ({
      priority: i + 1,
      action: typeof action === "string" ? action : String((action as Record<string, unknown>)?.action || action),
      daw_steps: "Open your DAW and apply this to the section flagged in your coaching.",
      impact: "Moves the track toward a finished arrangement",
    }));
  }

  const missing =
    (coaching.missing_elements as string[]) ||
    ((coaching.missing_sections as Record<string, unknown>[]) || [])
      .map((m) => m?.name)
      .filter(Boolean);

  return {
    completion_score: overview.completion_score ?? coaching.completion_score ?? 50,
    overall_summary: overview.overall_assessment ?? coaching.overall_summary ?? "",
    sections: sectionsOut,
    suggestions,
    missing_elements: missing || [],
    strengths: coaching.strengths || [],
    track_overview: overview,
    analysis_source: coaching.analysis_source || "pipeline",
  };
}
