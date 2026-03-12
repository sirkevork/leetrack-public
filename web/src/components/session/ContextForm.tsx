"use client";

import { Check } from "lucide-react";

interface ContextFormProps {
  trackStage: string;
  stuckDescription: string;
  moodTags: string[];
  referenceTrack: string;
  onTrackStageChange: (stage: string) => void;
  onStuckDescriptionChange: (description: string) => void;
  onMoodTagsChange: (tags: string[]) => void;
  onReferenceTrackChange: (reference: string) => void;
}

const TRACK_STAGES = [
  {
    id: "idea",
    label: "Just an idea",
    description: "Under 8 bars, rough concept only",
  },
  {
    id: "sketch",
    label: "Sketch",
    description: "Basic loop or structure exists",
  },
  {
    id: "partial",
    label: "Partial arrangement",
    description: "Some sections done, needs more",
  },
  {
    id: "nearly_done",
    label: "Nearly finished",
    description: "Mostly complete, needs final polish",
  },
];

const MOOD_OPTIONS = [
  "Dark",
  "Uplifting",
  "Melancholic",
  "Aggressive",
  "Dreamy",
  "Chill",
  "Energetic",
  "Experimental",
  "Romantic",
  "Tense",
  "Euphoric",
  "Gritty",
];

export default function ContextForm({
  trackStage,
  stuckDescription,
  moodTags,
  referenceTrack,
  onTrackStageChange,
  onStuckDescriptionChange,
  onMoodTagsChange,
  onReferenceTrackChange,
}: ContextFormProps) {
  const toggleMoodTag = (tag: string) => {
    onMoodTagsChange(
      moodTags.includes(tag)
        ? moodTags.filter((t) => t !== tag)
        : [...moodTags, tag]
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Track Stage */}
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-bold text-foreground font-sans uppercase tracking-widest mb-1">
            Where is your track right now?
          </h3>
          <p className="text-xs text-muted font-sans">
            This helps the AI calibrate the depth of coaching.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {TRACK_STAGES.map((stage) => (
            <button
              key={stage.id}
              onClick={() => onTrackStageChange(stage.id)}
              className={`relative text-left px-3 py-3 rounded-xl border transition-all ${
                trackStage === stage.id
                  ? "bg-primary/10 border-primary/50 shadow-[0_0_8px_rgba(166,236,224,0.08)]"
                  : "bg-background/50 border-border-subtle hover:border-primary/20"
              }`}
            >
              {trackStage === stage.id && (
                <Check className="w-3 h-3 absolute top-2 right-2 text-primary" />
              )}
              <p
                className={`text-xs font-bold font-sans mb-0.5 ${
                  trackStage === stage.id ? "text-primary" : "text-foreground"
                }`}
              >
                {stage.label}
              </p>
              <p className="text-[10px] text-muted font-sans">{stage.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Where are you stuck */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-bold text-foreground uppercase tracking-widest">
          Where are you stuck?
        </label>
        <textarea
          value={stuckDescription}
          onChange={(e) => onStuckDescriptionChange(e.target.value)}
          placeholder="e.g. I have a solid verse loop but I don't know how to build into the chorus. The drop feels weak compared to my reference..."
          className="w-full bg-background/50 border border-border-subtle rounded-xl px-4 py-3 text-sm font-sans text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all resize-none h-24 placeholder:text-muted/60"
        />
        <p className="text-xs text-muted">
          The more specific you are, the better the coaching.
        </p>
      </div>

      {/* Mood Tags */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-foreground uppercase tracking-widest">
          Intended mood / feel
        </label>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleMoodTag(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                moodTags.includes(tag)
                  ? "bg-primary/10 border-primary/40 text-primary shadow-[0_0_6px_rgba(166,236,224,0.1)]"
                  : "bg-background/50 border-border-subtle text-muted hover:border-primary/20 hover:text-foreground"
              }`}
            >
              {moodTags.includes(tag) && (
                <Check className="w-2.5 h-2.5 inline mr-1" />
              )}
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Reference Track */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-bold text-foreground uppercase tracking-widest">
          Reference track audio URL{" "}
          <span className="text-muted font-normal normal-case tracking-normal text-xs ml-1">
            (optional)
          </span>
        </label>
        <input
          type="url"
          value={referenceTrack}
          onChange={(e) => onReferenceTrackChange(e.target.value)}
          placeholder="https://… (direct link to a WAV, MP3, or FLAC file)"
          className="w-full bg-background/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm font-sans text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
        />
        <p className="text-xs text-muted">
          Paste a direct audio URL to compare BPM, key, and energy flow against your reference track.
        </p>
      </div>
    </div>
  );
}
