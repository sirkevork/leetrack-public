"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { ArrowRight, ArrowLeft, Zap } from "lucide-react";

import FileDropzone from "./FileDropzone";
import DAWSelector from "./DAWSelector";
import GenreSelector from "./GenreSelector";
import TrackInfoForm from "./TrackInfoForm";
import ContextForm from "./ContextForm";
import SessionSummary from "./SessionSummary";
import ProcessingStatus from "./ProcessingStatus";
import { analyzeAudioAction } from "@/app/actions/analyze";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type WizardStep = "upload" | "track-info" | "context" | "summary";
type UploadMode = "full-mix" | "stems";
type ProcessingStep =
  | "uploading"
  | "detecting"
  | "analyzing"
  | "coaching"
  | "saving"
  | "done"
  | "error";

interface WizardState {
  // Upload
  file: File | null;
  uploadMode: UploadMode;
  // Track Info
  daw: string;
  genre: string;
  subgenre: string;
  bpm: string;
  key: string;
  detectedBpm: string | null;
  detectedKey: string | null;
  // Context
  trackStage: string;
  stuckDescription: string;
  moodTags: string[];
  referenceTrack: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Step Indicator
// ─────────────────────────────────────────────────────────────────────────────

const STEPS: { id: WizardStep; label: string }[] = [
  { id: "upload", label: "Upload" },
  { id: "track-info", label: "Track Info" },
  { id: "context", label: "Context" },
  { id: "summary", label: "Review" },
];

function StepBar({ currentStep }: { currentStep: WizardStep }) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);
  return (
    <div className="flex items-center gap-0 w-full max-w-md mx-auto mb-8">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all ${i < currentIndex
                  ? "bg-primary border-primary text-background"
                  : i === currentIndex
                    ? "bg-primary/20 border-primary text-primary shadow-[0_0_8px_rgba(166,236,224,0.2)]"
                    : "bg-surface border-border-subtle text-muted"
                }`}
            >
              {i < currentIndex ? "✓" : i + 1}
            </div>
            <span
              className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${i <= currentIndex ? "text-foreground" : "text-muted"
                }`}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`flex-1 h-px mx-1 mt-[-12px] transition-all ${i < currentIndex ? "bg-primary/50" : "bg-border-subtle"
                }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

interface NewSessionWizardProps {
  defaultDaw?: string;
  defaultGenres?: string[];
}

export default function NewSessionWizard({
  defaultDaw = "",
  defaultGenres = [],
}: NewSessionWizardProps) {
  const [wizardStep, setWizardStep] = useState<WizardStep>("upload");
  const [processing, setProcessing] = useState(false);
  const [processStep, setProcessStep] = useState<ProcessingStep>("uploading");
  const [processError, setProcessError] = useState<string | null>(null);

  const [state, setState] = useState<WizardState>({
    file: null,
    uploadMode: "full-mix",
    daw: defaultDaw,
    genre: defaultGenres[0] || "",
    subgenre: "",
    bpm: "",
    key: "",
    detectedBpm: null,
    detectedKey: null,
    trackStage: "",
    stuckDescription: "",
    moodTags: [],
    referenceTrack: "",
  });

  const router = useRouter();
  const supabase = createClient();

  // Helpers to patch state
  const patch = (updates: Partial<WizardState>) =>
    setState((prev) => ({ ...prev, ...updates }));

  const canProceedFromUpload = state.file !== null;
  const canProceedFromTrackInfo = state.daw !== "" && state.genre !== "";

  // ───── Upload & quick-detect ─────
  const handleFileSelected = async (file: File) => {
    patch({ file });
  };

  // ───── Run detection when moving from Upload to Track Info ─────
  const handleNextFromUpload = async () => {
    if (!state.file) return;

    setWizardStep("track-info");

    // Quick BPM/key detection via Python API (fire-and-forget, show loading)
    try {
      const supabaseClient = createClient();
      const fileExt = state.file.name.split(".").pop() || "wav";
      const tempPath = `temp/${Date.now()}.${fileExt}`;

      // Upload to a temp location for detection
      const { error: uploadError } = await supabaseClient.storage
        .from("audio-uploads")
        .upload(tempPath, state.file, { cacheControl: "3600", upsert: false });

      if (!uploadError) {
        const { data: urlData } = supabaseClient.storage
          .from("audio-uploads")
          .getPublicUrl(tempPath);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PYTHON_API_URL || "http://127.0.0.1:8000"}/detect`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio_url: urlData.publicUrl }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            patch({
              detectedBpm: data.data.bpm ? String(data.data.bpm) : null,
              detectedKey: data.data.key || null,
            });
          }
        }
      }
    } catch {
      // Detection failed silently — user can enter manually
    }
  };

  // ───── Launch analysis ─────
  const handleLaunchSession = async () => {
    if (!state.file) return;

    setProcessing(true);
    setProcessError(null);

    try {
      setProcessStep("uploading");

      const fileExt = state.file.name.split(".").pop() || "wav";
      const sessionTempId = crypto.randomUUID();
      const filePath = `${sessionTempId}/mix.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("audio-uploads")
        .upload(filePath, state.file, { cacheControl: "3600", upsert: false });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: publicData } = supabase.storage
        .from("audio-uploads")
        .getPublicUrl(filePath);

      setProcessStep("coaching");

      const result = await analyzeAudioAction({
        fileUrl: publicData.publicUrl,
        fileName: state.file.name,
        daw: state.daw,
        genre: state.genre,
        subgenre: state.subgenre,
        trackStage: state.trackStage,
        stuckDescription: state.stuckDescription,
        moodTags: state.moodTags,
        referenceTrack: state.referenceTrack,
        bpmOverride: state.bpm || state.detectedBpm || "",
        keyOverride: state.key || state.detectedKey || "",
      });

      if (result.error === "PAYWALL_ERROR" || result.error === "LIMIT_REACHED") {
        router.push("/pricing?reason=limit");
        return;
      }

      if (!result.success || !result.sessionId) {
        throw new Error(result.error || "Analysis failed");
      }

      setProcessStep("done");
      setTimeout(() => {
        router.push(`/app/session/${result.sessionId}`);
      }, 800);
    } catch (err: any) {
      setProcessError(err.message || "Something went wrong");
      setProcessStep("error");
    }
  };

  const reset = () => {
    setProcessing(false);
    setProcessStep("uploading");
    setProcessError(null);
    patch({ file: null });
    setWizardStep("upload");
  };

  // ─────────── PROCESSING VIEW ───────────
  if (processing) {
    return (
      <div className="w-full max-w-lg mx-auto">
        <ProcessingStatus
          step={processStep}
          fileName={state.file?.name || ""}
          errorMessage={processError || undefined}
        />
        {processStep === "error" && (
          <div className="flex flex-col items-center gap-4 mt-6">
            <button
              onClick={reset}
              className="text-sm text-muted hover:text-foreground transition-colors underline underline-offset-4"
            >
              Start over
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─────────── WIZARD VIEW ───────────
  return (
    <div className="w-full max-w-2xl mx-auto">
      <StepBar currentStep={wizardStep} />

      <div className="bg-surface/50 backdrop-blur-md rounded-2xl border border-border-subtle shadow-xl p-8">

        {/* ── Step: Upload ── */}
        {wizardStep === "upload" && (
          <div className="flex flex-col gap-6">
            <FileDropzone
              acceptedFile={state.file}
              onFileSelected={(file) => patch({ file })}
              onEject={() => patch({ file: null })}
              mode={state.uploadMode}
              onModeChange={(mode) => patch({ uploadMode: mode })}
            />
            <div className="flex justify-end">
              <button
                onClick={handleNextFromUpload}
                disabled={!canProceedFromUpload}
                className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(166,236,224,0.2)] hover:shadow-[0_0_20px_rgba(166,236,224,0.4)] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step: Track Info ── */}
        {wizardStep === "track-info" && (
          <div className="flex flex-col gap-8">
            <DAWSelector
              selectedDaw={state.daw}
              onSelect={(daw) => patch({ daw })}
            />
            <GenreSelector
              selectedGenre={state.genre}
              selectedSubgenre={state.subgenre}
              onGenreChange={(genre) => patch({ genre })}
              onSubgenreChange={(subgenre) => patch({ subgenre })}
            />
            <TrackInfoForm
              bpm={state.bpm}
              musicalKey={state.key}
              detectedBpm={state.detectedBpm}
              detectedKey={state.detectedKey}
              onBpmChange={(bpm) => patch({ bpm })}
              onKeyChange={(key) => patch({ key })}
            />
            <div className="flex justify-between items-center">
              <button
                onClick={() => setWizardStep("upload")}
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                onClick={() => setWizardStep("context")}
                disabled={!canProceedFromTrackInfo}
                className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(166,236,224,0.2)] hover:shadow-[0_0_20px_rgba(166,236,224,0.4)] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step: Context ── */}
        {wizardStep === "context" && (
          <div className="flex flex-col gap-6">
            <ContextForm
              trackStage={state.trackStage}
              stuckDescription={state.stuckDescription}
              moodTags={state.moodTags}
              referenceTrack={state.referenceTrack}
              onTrackStageChange={(trackStage) => patch({ trackStage })}
              onStuckDescriptionChange={(stuckDescription) =>
                patch({ stuckDescription })
              }
              onMoodTagsChange={(moodTags) => patch({ moodTags })}
              onReferenceTrackChange={(referenceTrack) =>
                patch({ referenceTrack })
              }
            />
            <div className="flex justify-between items-center">
              <button
                onClick={() => setWizardStep("track-info")}
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                onClick={() => setWizardStep("summary")}
                className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(166,236,224,0.2)] hover:shadow-[0_0_20px_rgba(166,236,224,0.4)] transition-all hover:scale-105"
              >
                Review Session
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step: Summary & Launch ── */}
        {wizardStep === "summary" && (
          <div className="flex flex-col gap-6">
            <SessionSummary
              fileName={state.file?.name || ""}
              daw={state.daw}
              genre={state.genre}
              subgenre={state.subgenre}
              bpm={state.bpm}
              detectedBpm={state.detectedBpm}
              key={state.key}
              detectedKey={state.detectedKey}
              trackStage={state.trackStage}
              stuckDescription={state.stuckDescription}
              moodTags={state.moodTags}
              referenceTrack={state.referenceTrack}
            />
            <div className="flex justify-between items-center">
              <button
                onClick={() => setWizardStep("context")}
                className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                onClick={handleLaunchSession}
                className="flex items-center gap-2 bg-primary text-background font-bold px-8 py-3 rounded-full text-base uppercase tracking-wider shadow-[0_0_15px_rgba(166,236,224,0.3)] hover:shadow-[0_0_25px_rgba(166,236,224,0.5)] transition-all hover:scale-105"
              >
                <Zap className="w-4 h-4 fill-background" />
                Start Coaching Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
