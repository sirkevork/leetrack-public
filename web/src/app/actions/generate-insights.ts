"use server";

import { createClient } from "@/utils/supabase/server";

export async function generatePatternInsightsAction(userId: string) {
  const supabase = await createClient();

  const { data: sessions, error: fetchError } = await supabase
    .from("sessions")
    .select("created_at, completion_score, coaching_data, stuck_description")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (fetchError || !sessions || sessions.length < 2) {
    return {
      success: false,
      reason: "Not enough sessions to detect patterns (need at least 2).",
    };
  }

  const scores = sessions.map((s) => s.completion_score || 0);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const stuckTopics = sessions
    .map((s) => (s.stuck_description || "").toLowerCase())
    .filter(Boolean);

  const transitionMentions = stuckTopics.filter(
    (t) => t.includes("transition") || t.includes("build") || t.includes("drop")
  ).length;

  const arrangementMentions = stuckTopics.filter(
    (t) => t.includes("arrangement") || t.includes("section") || t.includes("outro")
  ).length;

  const soundMentions = stuckTopics.filter(
    (t) => t.includes("sound") || t.includes("mix") || t.includes("preset")
  ).length;

  let insightText = "";

  if (transitionMentions >= 2) {
    insightText =
      "In most of your recent sessions, you get stuck around transitions and drops. " +
      "Next session: before touching any synth preset, add one 2-bar fill between every section boundary — " +
      "snare roll, filter sweep, or drum break. That single habit will unlock faster finishes.";
  } else if (arrangementMentions >= 2) {
    insightText =
      "Your pattern shows arrangement friction — tracks start strong but feel incomplete. " +
      "Try building your next track backward: sketch the drop first, then add intro and outro around it. " +
      "Bedroom producers who finish more often anchor on the peak section, not the loop.";
  } else if (soundMentions >= 2 && avgScore < 65) {
    insightText =
      "You tend to dive into sound design early while arrangement scores stay moderate. " +
      "Commit to 45 minutes of arrangement-only work on your next upload — no new presets until a breakdown and second peak exist.";
  } else if (avgScore >= 75) {
    insightText =
      "Your recent scores are strong — you're consistently getting tracks near finished. " +
      "Double down on what works: pick your highest-scoring session and reuse that section-length template on the next WIP.";
  } else {
    const latestStuck = sessions[0]?.stuck_description;
    insightText =
      latestStuck
        ? `Recurring theme: "${latestStuck.slice(0, 80)}". Pick one concrete 30-minute task from your last coaching suggestions and finish it before opening a new project.`
        : "Your sessions show steady progress — focus on finishing one section per sit-down instead of polishing the whole track each time.";
  }

  const { error: insertError } = await supabase.from("user_insights").insert([
    {
      user_id: userId,
      content: insightText,
      type: "recurring_pattern",
    },
  ]);

  if (insertError) {
    console.error("Failed to insert insight:", insertError);
    throw new Error("Failed to save insight to database.");
  }

  return { success: true, insight: insightText };
}
