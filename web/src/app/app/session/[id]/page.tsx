"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { notFound } from "next/navigation";

import SessionHeader from "@/components/session/SessionHeader";
import SessionActions from "@/components/session/SessionActions";
import SessionTimer from "@/components/session/SessionTimer";
import SectionFeedback from "@/components/session/SectionFeedback";
import SuggestionsQueue from "@/components/session/SuggestionsQueue";
import WaveformPlayer from "@/components/audio/WaveformPlayer";
import CoPilotChat from "@/components/CoPilotChat";
import EnergyChart from "@/components/coaching/EnergyChart";
import RecommendedModules from "@/components/session/RecommendedModules";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TabId = "sections" | "suggestions" | "chat";

const TABS: { id: TabId; label: string }[] = [
  { id: "sections", label: "Section Feedback" },
  { id: "suggestions", label: "What's Next" },
  { id: "chat", label: "Chat Coach" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Page Component
// ─────────────────────────────────────────────────────────────────────────────

export default function CoachingSessionPage() {
  const params = useParams();
  const sessionId = params.id as string;

  const [sessionData, setSessionData] = useState<any>(null);
  const [trackData, setTrackData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("sections");
  const [seekTime, setSeekTime] = useState<number | null>(null);
  // Live score from the /score endpoint — overrides the cached DB value once ready
  const [liveScore, setLiveScore] = useState<number | null>(null);
  // Gap report from POST /compare — only populated when reference_track is a URL
  const [gapReport, setGapReport] = useState<{
    bpm_delta: number;
    key_compatibility: { track_key: string; reference_key: string; relationship: string; score: number };
    energy_curve: { correlation: number; mean_diff: number };
    brightness_delta: number;
  } | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      const supabase = createClient();

      const { data: session, error } = await supabase
        .from("sessions")
        .select("*, tracks(*)")
        .eq("id", sessionId)
        .single();

      if (error || !session) {
        setLoading(false);
        return;
      }

      setSessionData(session);
      setTrackData(session.tracks);
      setLoading(false);
    };

    fetchSession();
  }, [sessionId]);

  // Fetch live completion score from the Python scoring endpoint using Mode B
  // (pre-computed sections + energy_curve — no audio re-download needed).
  // The cached DB score is shown immediately while this resolves in the background.
  useEffect(() => {
    if (!sessionData) return;

    const coaching = sessionData.coaching_data || {};
    const llmSections = coaching.sections || [];
    const energyCurve = sessionData.energy_curve || [];

    // Need at least sections or an energy curve to get a meaningful score
    if (llmSections.length === 0 && energyCurve.length === 0) return;

    // duration_seconds: each energy chunk is 5 seconds (matches compute_energy_curve defaults)
    const estimatedDuration = energyCurve.length * 5;

    const genre = sessionData.tracks?.genre || "";

    const pyApiUrl =
      process.env.NEXT_PUBLIC_PYTHON_API_URL || "http://127.0.0.1:8000";

    fetch(`${pyApiUrl}/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sections: llmSections,
        basic_features: {
          energy_curve: energyCurve,
          duration_seconds: estimatedDuration,
        },
        genre,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && typeof data.completion_score === "number") {
          setLiveScore(data.completion_score);
        }
      })
      .catch(() => {
        // Score endpoint unavailable — keep showing the cached DB score
      });
  }, [sessionData]);

  // Fetch reference track comparison when a reference URL is stored on the session.
  // Runs silently in the background — the card only appears once data resolves.
  useEffect(() => {
    if (!sessionData) return;

    const referenceUrl = sessionData.reference_track;
    const trackUrl = sessionData.audio_url || sessionData.tracks?.audio_url;

    // Both URLs required; skip if reference_track is a plain text description (no protocol)
    if (!referenceUrl || !trackUrl) return;
    if (!referenceUrl.startsWith("http://") && !referenceUrl.startsWith("https://")) return;

    const pyApiUrl =
      process.env.NEXT_PUBLIC_PYTHON_API_URL || "http://127.0.0.1:8000";

    fetch(`${pyApiUrl}/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track_url: trackUrl, reference_url: referenceUrl }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data.gap_report) {
          setGapReport(data.gap_report);
        }
      })
      .catch(() => {
        // Compare endpoint unavailable — card stays hidden
      });
  }, [sessionData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 bg-primary/80 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Session Not Found</h2>
        <p className="text-sm text-muted mb-6">The requested coaching session could not be found or has been removed.</p>
        <a
          href="/app"
          className="px-5 py-2.5 rounded-xl bg-primary text-background font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-all"
        >
          Return to Dashboard
        </a>
      </div>
    );
  }


  const coachingData = sessionData.coaching_data || {};
  const sections = coachingData.sections || [];
  const suggestions = coachingData.suggestions || sessionData.suggestions || [];
  // Use the live score from the /score endpoint once available; fall back to the
  // cached DB value in the meantime so the header always shows something.
  const cachedScore = sessionData.completion_score || coachingData.completion_score || 0;
  const completionScore = liveScore ?? cachedScore;
  const overallSummary = coachingData.overall_summary || "";

  // Seek helper — sets seekTime and clears it after one tick
  const seekToSeconds = (seconds: number) => {
    setSeekTime(seconds);
    setTimeout(() => setSeekTime(null), 100);
  };

  // Convert "M:SS" or "H:MM:SS" timestamp string to seconds
  const timestampStringToSeconds = (ts: string): number => {
    const parts = ts.split(":").map(Number);
    return parts.length === 2
      ? parts[0] * 60 + parts[1]
      : parts[0] * 3600 + parts[1] * 60 + parts[2];
  };

  // For SectionFeedback — receives (name: string, timestampStart: string)
  const handleSectionClick = (name: string, timestampStart: string) => {
    seekToSeconds(timestampStringToSeconds(timestampStart));
  };

  // For WaveformPlayer — receives (sectionName: string, timeSeconds: number)
  const handleWaveformSectionClick = (_name: string, timeSeconds: number) => {
    seekToSeconds(timeSeconds);
  };

  const audioUrl = sessionData.audio_url || trackData?.audio_url || "";

  // Build context for the chat component
  const chatContext = {
    track_name: trackData?.name || "Unknown Track",
    target_genre: trackData?.genre || sessionData.detected_genre || "",
    desired_vibe: sessionData.stuck_description || "",
    daw: trackData?.daw || "",
    bpm: sessionData.bpm || trackData?.bpm || null,
    key: sessionData.key || trackData?.key || null,
    lufs: sessionData.lufs || null,
    brightness: sessionData.brightness || null,
    ai_advice: coachingData,
    completion_score: completionScore, // already resolves to liveScore ?? cachedScore
    sections,
    suggestions,
  };

  return (
    <div className="flex flex-col min-h-screen bg-background animate-fade-in">
      {/* Sticky Top Bar */}
      <SessionHeader
        trackName={trackData?.name || "Coaching Session"}
        daw={trackData?.daw || ""}
        genre={trackData?.genre || ""}
        subgenre={trackData?.subgenre || null}
        bpm={sessionData.bpm || trackData?.bpm || null}
        musicalKey={sessionData.key || trackData?.key || null}
        completionScore={completionScore}
        overallSummary={overallSummary}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full gap-0 overflow-hidden">

        {/* Left Panel: Waveform + Energy Curve */}
        <div className="lg:w-[45%] p-6 flex flex-col gap-4 border-r border-border-subtle min-h-0 max-h-[45vh] overflow-y-auto lg:max-h-none lg:overflow-visible">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
            Audio Player
          </h2>

          {audioUrl ? (
            <WaveformPlayer
              audioUrl={audioUrl}
              sections={sections}
              onSectionClick={handleWaveformSectionClick}
              seekToTime={seekTime}
            />
          ) : (
            <div className="h-32 flex items-center justify-center bg-surface/30 rounded-xl border border-border-subtle text-muted text-sm font-mono">
              No audio file available
            </div>
          )}

          {/* Energy Curve — track vs genre reference */}
          {sessionData.energy_curve?.length > 0 && (
            <div className="bg-surface/30 rounded-xl border border-border-subtle p-3">
              <EnergyChart
                energyCurve={sessionData.energy_curve}
                genreSlug={trackData?.genre || undefined}
              />
            </div>
          )}

          {/* Reference Track Comparison — shown only when gap_report resolves */}
          {gapReport && (
            <div className="bg-surface/30 rounded-xl border border-border-subtle p-3 flex flex-col gap-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
                vs Reference Track
              </p>

              <div className="grid grid-cols-3 gap-2">
                {/* BPM Delta */}
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted/60 font-mono">BPM Gap</p>
                  <p className={`text-sm font-black font-mono ${Math.abs(gapReport.bpm_delta) <= 3 ? "text-primary" : Math.abs(gapReport.bpm_delta) <= 10 ? "text-yellow-400" : "text-orange-400"}`}>
                    {gapReport.bpm_delta > 0 ? "+" : ""}{gapReport.bpm_delta.toFixed(1)}
                  </p>
                  <p className="text-[9px] text-muted/50 font-sans">
                    {Math.abs(gapReport.bpm_delta) <= 3 ? "Very close" : Math.abs(gapReport.bpm_delta) <= 10 ? "Minor gap" : "Large gap"}
                  </p>
                </div>

                {/* Key Compatibility */}
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted/60 font-mono">Key</p>
                  <p className={`text-sm font-black font-mono capitalize ${
                    gapReport.key_compatibility.relationship === "same" ? "text-primary"
                    : gapReport.key_compatibility.relationship === "relative" ? "text-yellow-400"
                    : gapReport.key_compatibility.relationship === "unrelated" ? "text-orange-400"
                    : "text-muted"
                  }`}>
                    {gapReport.key_compatibility.relationship}
                  </p>
                  <p className="text-[9px] text-muted/50 font-sans truncate">
                    {gapReport.key_compatibility.track_key} → {gapReport.key_compatibility.reference_key}
                  </p>
                </div>

                {/* Energy Correlation */}
                <div className="flex flex-col gap-1">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted/60 font-mono">Energy Match</p>
                  <p className={`text-sm font-black font-mono ${
                    gapReport.energy_curve.correlation >= 0.8 ? "text-primary"
                    : gapReport.energy_curve.correlation >= 0.5 ? "text-yellow-400"
                    : "text-orange-400"
                  }`}>
                    {Math.round(gapReport.energy_curve.correlation * 100)}%
                  </p>
                  <p className="text-[9px] text-muted/50 font-sans">
                    {gapReport.energy_curve.correlation >= 0.8 ? "Similar arc" : gapReport.energy_curve.correlation >= 0.5 ? "Partial match" : "Different shape"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Strengths and Missing Elements — compact display */}
          {(coachingData.strengths?.length > 0 || coachingData.missing_elements?.length > 0) && (
            <div className="grid grid-cols-2 gap-3 mt-2">
              {coachingData.strengths?.length > 0 && (
                <div className="bg-surface/30 rounded-xl border border-border-subtle p-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">
                    Strengths
                  </p>
                  <ul className="flex flex-col gap-1">
                    {coachingData.strengths.slice(0, 4).map((s: string, i: number) => (
                      <li key={i} className="text-xs text-muted font-sans flex items-start gap-1.5">
                        <span className="text-primary text-[8px] mt-1">&#9670;</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {coachingData.missing_elements?.length > 0 && (
                <div className="bg-surface/30 rounded-xl border border-border-subtle p-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-secondary mb-2">
                    Missing
                  </p>
                  <ul className="flex flex-col gap-1">
                    {coachingData.missing_elements.slice(0, 4).map((m: string, i: number) => (
                      <li key={i} className="text-xs text-muted font-sans flex items-start gap-1.5">
                        <span className="text-secondary text-[8px] mt-1">&#9670;</span>
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Learning module recommendations based on weak dimensions */}
          {sections.length > 0 && <RecommendedModules sections={sections} />}
        </div>

        {/* Right Panel: Tabbed Coaching Interface */}
        <div className="lg:w-[55%] flex flex-col overflow-hidden min-h-[50vh] lg:min-h-0">
          {/* Session Timer — renders above the tab bar */}
          <SessionTimer trackName={trackData?.name || "your track"} />

          {/* Tab bar */}
          <div className="flex border-b border-border-subtle px-6 pt-6 gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-t-lg transition-all border-b-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  activeTab === tab.id
                    ? "text-primary border-primary bg-primary/5"
                    : "text-muted border-transparent hover:text-foreground hover:bg-surface/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "sections" && (
              <SectionFeedback
                sections={sections}
                onSectionClick={handleSectionClick}
              />
            )}
            {activeTab === "suggestions" && (
              <SuggestionsQueue suggestions={suggestions} />
            )}
            {activeTab === "chat" && (
              <CoPilotChat analysisContext={chatContext} />
            )}
          </div>

        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <SessionActions
        sessionId={sessionId}
        trackId={trackData?.id || ""}
        coachingData={coachingData}
        trackName={trackData?.name || "Coaching Session"}
        daw={trackData?.daw || ""}
        genre={trackData?.genre || ""}
        bpm={sessionData.bpm || trackData?.bpm || null}
        musicalKey={sessionData.key || trackData?.key || null}
        completionScore={completionScore}
      />
    </div>
  );
}
