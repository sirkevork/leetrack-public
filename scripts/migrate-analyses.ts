/**
 * migrate-analyses.ts
 *
 * One-time migration script to copy all records from the old `analyses` table
 * into the new `tracks` + `sessions` tables introduced in V2.
 *
 * Run with:
 *   npx ts-node --project tsconfig.json scripts/migrate-analyses.ts
 *
 * Prerequisites:
 *   - Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env
 *   - The 001_v2_schema.sql migration must already be applied in Supabase
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: "./web/.env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

// Use service role to bypass RLS during migration
const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface OldAnalysis {
  id: string;
  user_id: string;
  track_name: string;
  bpm: number | null;
  lufs: number | null;
  brightness: number | null;
  ai_advice: Record<string, any> | string | null;
  energy_curve: number[] | null;
  created_at: string;
}

async function migrateAnalyses() {
  console.log("Starting migration of analyses -> tracks + sessions...");

  // 1. Fetch all existing analyses
  const { data: analyses, error: fetchError } = await supabase
    .from("analyses")
    .select("*")
    .order("created_at", { ascending: true });

  if (fetchError) {
    console.error("Failed to fetch analyses:", fetchError.message);
    process.exit(1);
  }

  if (!analyses || analyses.length === 0) {
    console.log("No analyses found. Nothing to migrate.");
    return;
  }

  console.log(`Found ${analyses.length} analyses to migrate.`);

  let successCount = 0;
  let errorCount = 0;

  for (const analysis of analyses as OldAnalysis[]) {
    try {
      // Parse ai_advice if it came back as a string
      let parsedAdvice: Record<string, any> | null = null;
      if (typeof analysis.ai_advice === "string") {
        try {
          parsedAdvice = JSON.parse(analysis.ai_advice);
        } catch {
          parsedAdvice = null;
        }
      } else {
        parsedAdvice = analysis.ai_advice;
      }

      // Extract key from ai_advice if present
      const detectedKey: string | null = parsedAdvice?.key ?? null;

      // 2. Create a track record
      const { data: track, error: trackError } = await supabase
        .from("tracks")
        .insert({
          user_id: analysis.user_id,
          name: analysis.track_name || "Untitled Track",
          bpm: analysis.bpm,
          key: detectedKey,
          audio_url: null, // Legacy analyses did not store audio URLs directly
          created_at: analysis.created_at,
          updated_at: analysis.created_at,
        })
        .select("id")
        .single();

      if (trackError || !track) {
        throw new Error(`Track insert failed: ${trackError?.message}`);
      }

      // 3. Map old ai_advice to new coaching_data format
      // The old schema stored aspect_analysis[] and overall_feedback.
      // We wrap this so the coaching session page can still render it.
      const coachingData = parsedAdvice
        ? {
            overall_summary: parsedAdvice.overall_feedback ?? "",
            sections: [], // Old data had no section-based breakdown
            suggestions: (parsedAdvice.aspect_analysis ?? []).flatMap(
              (aspect: any, idx: number) =>
                (aspect.suggestions ?? []).map(
                  (suggestion: string, sIdx: number) => ({
                    priority: idx * 10 + sIdx + 1,
                    action: suggestion,
                    daw_steps: suggestion,
                    impact: aspect.aspect_name ?? "General",
                  })
                )
            ),
            missing_elements: [],
            strengths: [],
            // Preserve the raw V1 data for reference
            _legacy_v1: parsedAdvice,
          }
        : null;

      // 4. Create a session record linked to the track
      const { error: sessionError } = await supabase
        .from("sessions")
        .insert({
          user_id: analysis.user_id,
          track_id: track.id,
          bpm: analysis.bpm,
          key: detectedKey,
          lufs: analysis.lufs,
          brightness: analysis.brightness,
          energy_curve: analysis.energy_curve ?? [],
          coaching_data: coachingData,
          suggestions: coachingData?.suggestions ?? [],
          audio_url: null,
          created_at: analysis.created_at,
        });

      if (sessionError) {
        throw new Error(`Session insert failed: ${sessionError.message}`);
      }

      successCount++;
      console.log(
        `  Migrated analysis ${analysis.id} -> track ${track.id} (${analysis.track_name})`
      );
    } catch (err: any) {
      errorCount++;
      console.error(`  ERROR migrating analysis ${analysis.id}: ${err.message}`);
    }
  }

  console.log("\nMigration complete.");
  console.log(`  Success: ${successCount}`);
  console.log(`  Errors:  ${errorCount}`);

  if (errorCount === 0) {
    console.log(
      "\nAll analyses migrated successfully. You may now safely archive the `analyses` table."
    );
  } else {
    console.log(
      "\nSome analyses failed to migrate. Review errors above before archiving the old table."
    );
  }
}

migrateAnalyses().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
