"use server";

import { createClient } from "@/utils/supabase/server";
import { normalizeCoachingOutput } from "@/lib/coaching/normalize";

// ─────────────────────────────────────────────────────────────────────────────
// Input types
// ─────────────────────────────────────────────────────────────────────────────

interface AnalyzeParams {
  fileUrl: string;
  fileName: string;
  daw: string;
  genre: string;
  subgenre?: string;
  trackStage?: string;
  stuckDescription?: string;
  desiredVibe?: string;
  moodTags?: string[];
  referenceTrack?: string;
  bpmOverride?: string;
  keyOverride?: string;
}

interface AnalyzeResult {
  success: boolean;
  sessionId?: string;
  error?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tier limits
// ─────────────────────────────────────────────────────────────────────────────

const MONTHLY_LIMITS: Record<string, number> = {
  free: 3,
  pro: 25,
  studio: Infinity,
};

async function getSessionCountThisMonth(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<number> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfMonth.toISOString());

  return count ?? 0;
}

function resolvePythonApiUrl(): string {
  return (
    process.env.PYTHON_API_URL ||
    process.env.NEXT_PUBLIC_PYTHON_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/$/, "");
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Action — Phase 5 analysis pipeline only (no text LLM fallback)
// ─────────────────────────────────────────────────────────────────────────────

export async function analyzeAudioAction(
  params: AnalyzeParams
): Promise<AnalyzeResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("User not authenticated.");

    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier, is_pro, free_credits")
      .eq("id", user.id)
      .single();

    if (!profile) throw new Error("User profile not found.");

    const tier =
      profile.subscription_tier ||
      (profile.is_pro ? "pro" : "free");

    const monthlyLimit = MONTHLY_LIMITS[tier] ?? MONTHLY_LIMITS.free;

    if (monthlyLimit !== Infinity) {
      const sessionsThisMonth = await getSessionCountThisMonth(supabase, user.id);
      if (sessionsThisMonth >= monthlyLimit) {
        return { success: false, error: "LIMIT_REACHED" };
      }
    }

    const pythonApiUrl = resolvePythonApiUrl();
    const pipelineSessionId = crypto.randomUUID();

    console.log(`Calling analysis pipeline: ${pythonApiUrl}/analyze/coach`);

    const pythonRes = await fetch(`${pythonApiUrl}/analyze/coach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: pipelineSessionId,
        user_id: user.id,
        audio_url: params.fileUrl,
        daw: params.daw || "FL Studio",
        genre: params.genre || "Future Bass",
        stuck_description: params.stuckDescription || "Stuck mid-track",
        vibe_description:
          params.desiredVibe ||
          (params.moodTags?.length ? params.moodTags.join(", ") : "Energetic & finished"),
        track_stage: params.trackStage || "partial",
      }),
      signal: AbortSignal.timeout(180000),
    });

    if (!pythonRes.ok) {
      const errText = await pythonRes.text().catch(() => "");
      const hint =
        pythonRes.status === 502 || pythonRes.status === 503
          ? " The API may be waking up (Render free tier) — wait 60 seconds and try again."
          : "";
      throw new Error(
        `Analysis pipeline unavailable (HTTP ${pythonRes.status}).` +
          ` Ensure the Python API at ${pythonApiUrl} is running.${hint} ${errText.slice(0, 120)}`
      );
    }

    const data = await pythonRes.json();
    if (!data.success || !data.coaching) {
      throw new Error("Analysis pipeline returned no coaching data.");
    }

    const coachingData = normalizeCoachingOutput(data.coaching) as Record<string, any>;
    const analysisMeta = (data.analysis || data.coaching?.analysis || {}) as Record<string, any>;

    if (!coachingData.overall_summary) {
      coachingData.overall_summary =
        "Coaching analysis complete. See sections below for detailed feedback.";
    }
    if (!Array.isArray(coachingData.sections)) coachingData.sections = [];
    if (!Array.isArray(coachingData.suggestions)) coachingData.suggestions = [];

    const bpm =
      params.bpmOverride
        ? parseFloat(params.bpmOverride)
        : analysisMeta.bpm ?? null;
    const musicalKey =
      params.keyOverride || analysisMeta.key || null;

    const { data: track, error: trackError } = await supabase
      .from("tracks")
      .insert({
        user_id: user.id,
        name: params.fileName,
        genre: params.genre,
        subgenre: params.subgenre || null,
        daw: params.daw,
        bpm,
        key: musicalKey,
        audio_url: params.fileUrl,
        current_completion_score: coachingData.completion_score || 0,
      })
      .select("id")
      .single();

    if (trackError || !track) {
      throw new Error(`Failed to save track: ${trackError?.message}`);
    }

    const { data: session, error: sessionError } = await supabase
      .from("sessions")
      .insert({
        user_id: user.id,
        track_id: track.id,
        track_stage: params.trackStage || null,
        stuck_description: params.stuckDescription || null,
        mood_tags: params.moodTags || [],
        reference_track: params.referenceTrack || null,
        bpm,
        key: musicalKey,
        lufs: analysisMeta.lufs ?? null,
        brightness: analysisMeta.brightness_centroid ?? null,
        energy_curve: analysisMeta.energy_curve || [],
        completion_score: coachingData.completion_score || 0,
        coaching_data: coachingData,
        suggestions: coachingData.suggestions || [],
        audio_url: params.fileUrl,
      })
      .select("id")
      .single();

    if (sessionError || !session) {
      throw new Error(`Failed to save session: ${sessionError?.message}`);
    }

    if (!profile.is_pro && (profile.free_credits ?? 0) > 0) {
      await supabase
        .from("profiles")
        .update({ free_credits: (profile.free_credits ?? 1) - 1 })
        .eq("id", user.id);
    }

    return { success: true, sessionId: session.id };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Analysis failed";
    console.error("analyzeAudioAction error:", error);
    return { success: false, error: message };
  }
}
