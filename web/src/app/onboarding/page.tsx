"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  ArrowRight,
  Check,
  Sparkles,
  Music2,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────

const DAWS = [
  { id: "fl_studio", label: "FL Studio" },
  { id: "ableton", label: "Ableton Live" },
  { id: "logic", label: "Logic Pro" },
  { id: "studio_one", label: "Studio One" },
  { id: "bitwig", label: "Bitwig" },
  { id: "pro_tools", label: "Pro Tools" },
  { id: "cubase", label: "Cubase" },
  { id: "reaper", label: "Reaper" },
  { id: "garageband", label: "GarageBand" },
];

const GENRES = [
  "Hip Hop",
  "Trap",
  "R&B",
  "Pop",
  "Future Bass",
  "House",
  "Deep House",
  "Tech House",
  "Techno",
  "Drum & Bass",
  "Dubstep",
  "EDM",
  "Ambient",
  "Lo-Fi",
  "Jazz",
  "Neo Soul",
  "Afrobeats",
  "Rock",
  "Experimental",
  "Other",
];

const EXPERIENCE_LEVELS = [
  {
    id: "beginner",
    label: "Beginner",
    description: "Less than 1 year of production experience",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    description: "1 to 3 years — know the basics, still learning",
  },
  {
    id: "advanced",
    label: "Advanced",
    description: "3+ years — comfortable in your DAW",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Step indicator
// ─────────────────────────────────────────────────────────────────────────────

function StepIndicator({
  currentStep,
  totalSteps,
}: {
  currentStep: number;
  totalSteps: number;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i < currentStep
              ? "bg-primary w-8"
              : i === currentStep
              ? "bg-primary/50 w-6"
              : "bg-border-subtle w-4"
          }`}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [primaryDaw, setPrimaryDaw] = useState<string>("");
  const [secondaryDaws, setSecondaryDaws] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [experience, setExperience] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const TOTAL_STEPS = 5;

  const toggleSecondaryDaw = (dawId: string) => {
    setSecondaryDaws((prev) =>
      prev.includes(dawId) ? prev.filter((d) => d !== dawId) : [...prev, dawId]
    );
  };

  const toggleGenre = (genre: string) => {
    setGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : prev.length < 5
        ? [...prev, genre]
        : prev
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          primary_daw: primaryDaw || null,
          secondary_daws: secondaryDaws,
          genre_preferences: genres,
          experience_level: experience || "intermediate",
          onboarding_completed: true,
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      router.push("/app/new");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save preferences. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/8 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        {/* Logo + Step Indicator */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-surface border border-primary/30 text-primary shadow-[0_0_10px_rgba(0,240,255,0.2)] flex items-center justify-center font-bold tracking-tighter font-sans text-sm">
              LT
            </div>
            <span className="font-bold text-base text-foreground font-sans">
              Leetrack
            </span>
          </div>
          <StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} />
        </div>

        {/* Card */}
        <div className="bg-surface/50 backdrop-blur-md rounded-2xl border border-border-subtle shadow-2xl p-8">

          {/* ── Step 0: Welcome ── */}
          {step === 0 && (
            <div className="flex flex-col items-center text-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.1)]">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-sans text-foreground mb-3">
                  Welcome to Leetrack!
                </h1>
                <p className="text-muted font-sans leading-relaxed">
                  Let's take 60 seconds to set up your coaching experience. This
                  helps the AI give you DAW-specific instructions tailored to
                  the genres you produce.
                </p>
              </div>
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 bg-primary text-background font-bold px-8 py-3 rounded-full uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all hover:scale-105"
              >
                Let's Go
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ── Step 1: DAW Selection ── */}
          {step === 1 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold font-sans text-foreground mb-1">
                  What's your primary DAW?
                </h2>
                <p className="text-sm text-muted font-sans">
                  All coaching instructions will use its terminology and workflow.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {DAWS.map((daw) => (
                  <button
                    key={daw.id}
                    onClick={() => setPrimaryDaw(daw.id)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all border ${
                      primaryDaw === daw.id
                        ? "bg-primary/10 border-primary/50 text-primary shadow-[0_0_8px_rgba(0,240,255,0.1)]"
                        : "bg-background/50 border-border-subtle text-muted hover:border-primary/20 hover:text-foreground"
                    }`}
                  >
                    {daw.label}
                  </button>
                ))}
              </div>

              {primaryDaw && (
                <div>
                  <p className="text-xs text-muted mb-2 font-semibold uppercase tracking-widest">
                    Also use other DAWs? (optional)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {DAWS.filter((d) => d.id !== primaryDaw).map((daw) => (
                      <button
                        key={daw.id}
                        onClick={() => toggleSecondaryDaw(daw.id)}
                        className={`px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider border transition-all ${
                          secondaryDaws.includes(daw.id)
                            ? "bg-primary/10 border-primary/30 text-primary"
                            : "bg-background/50 border-border-subtle text-muted hover:border-primary/20"
                        }`}
                      >
                        {daw.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setStep(0)}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all hover:scale-105"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 2: Genre Preferences ── */}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold font-sans text-foreground mb-1">
                  What genres do you produce?
                </h2>
                <p className="text-sm text-muted font-sans">
                  Select up to 5 genres. The AI will use genre conventions when
                  coaching your tracks.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {GENRES.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      genres.includes(genre)
                        ? "bg-primary/10 border-primary/50 text-primary shadow-[0_0_8px_rgba(0,240,255,0.1)]"
                        : "bg-background/50 border-border-subtle text-muted hover:border-primary/20 hover:text-foreground"
                    }`}
                  >
                    {genres.includes(genre) && (
                      <Check className="w-3 h-3 inline mr-1" />
                    )}
                    {genre}
                  </button>
                ))}
              </div>

              <p className="text-xs text-muted">
                {genres.length}/5 selected
              </p>

              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all hover:scale-105"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Experience Level ── */}
          {step === 3 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold font-sans text-foreground mb-1">
                  Your production experience
                </h2>
                <p className="text-sm text-muted font-sans">
                  This helps calibrate the coaching language — more technical for
                  advanced, more guided for beginners.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setExperience(level.id)}
                    className={`w-full text-left px-4 py-4 rounded-xl border transition-all ${
                      experience === level.id
                        ? "bg-primary/10 border-primary/50 shadow-[0_0_10px_rgba(0,240,255,0.08)]"
                        : "bg-background/50 border-border-subtle hover:border-primary/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-bold font-sans text-sm ${
                          experience === level.id ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {level.label}
                      </span>
                      {experience === level.id && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted mt-1 font-sans">
                      {level.description}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  className="flex items-center gap-2 bg-primary text-background font-bold px-6 py-2.5 rounded-full text-sm uppercase tracking-wider shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all hover:scale-105"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 4: Ready ── */}
          {step === 4 && (
            <div className="flex flex-col items-center text-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.1)]">
                <Music2 className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold font-sans text-foreground mb-3">
                  You're all set!
                </h2>
                <p className="text-muted font-sans leading-relaxed">
                  Your coaching experience is configured. Let's finish your first
                  track together.
                </p>
              </div>

              {/* Summary */}
              <div className="w-full bg-background/50 rounded-xl border border-border-subtle p-4 text-left">
                <div className="flex flex-col gap-2 text-sm">
                  {primaryDaw && (
                    <div className="flex justify-between">
                      <span className="text-muted">Primary DAW</span>
                      <span className="text-foreground font-semibold">
                        {DAWS.find((d) => d.id === primaryDaw)?.label}
                      </span>
                    </div>
                  )}
                  {genres.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted">Genres</span>
                      <span className="text-foreground font-semibold text-right max-w-[200px]">
                        {genres.join(", ")}
                      </span>
                    </div>
                  )}
                  {experience && (
                    <div className="flex justify-between">
                      <span className="text-muted">Experience</span>
                      <span className="text-foreground font-semibold capitalize">
                        {experience}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={handleFinish}
                  disabled={saving}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-background font-bold px-8 py-3 rounded-full uppercase tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    "Saving..."
                  ) : (
                    <>
                      Start My First Session
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    if (!saving) {
                      handleFinish();
                    }
                  }}
                  disabled={saving}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  Explore the dashboard first
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
