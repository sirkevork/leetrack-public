import { Music2, Monitor, Library, Tag, MessageSquare, Link2 } from "lucide-react";

interface SessionSummaryProps {
  fileName: string;
  daw: string;
  genre: string;
  subgenre: string;
  bpm: string;
  detectedBpm: string | null;
  key: string;
  detectedKey: string | null;
  trackStage: string;
  stuckDescription: string;
  moodTags: string[];
  referenceTrack: string;
}

const DAW_LABELS: Record<string, string> = {
  fl_studio: "FL Studio",
  ableton: "Ableton Live",
  logic: "Logic Pro",
  studio_one: "Studio One",
  bitwig: "Bitwig",
  pro_tools: "Pro Tools",
  cubase: "Cubase",
  reaper: "Reaper",
  garageband: "GarageBand",
};

const STAGE_LABELS: Record<string, string> = {
  idea: "Just an idea",
  sketch: "Sketch",
  partial: "Partial arrangement",
  nearly_done: "Nearly finished",
};

interface SummaryRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  empty?: boolean;
}

function SummaryRow({ icon, label, value, empty }: SummaryRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border-subtle last:border-0">
      <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-xs font-bold text-muted uppercase tracking-widest mb-0.5">
          {label}
        </p>
        <p
          className={`text-sm font-sans ${
            empty ? "text-muted italic" : "text-foreground font-medium"
          }`}
        >
          {value || "Not set"}
        </p>
      </div>
    </div>
  );
}

export default function SessionSummary({
  fileName,
  daw,
  genre,
  subgenre,
  bpm,
  detectedBpm,
  key,
  detectedKey,
  trackStage,
  stuckDescription,
  moodTags,
  referenceTrack,
}: SessionSummaryProps) {
  const bpmDisplay = bpm || detectedBpm || "Not detected";
  const keyDisplay = key || detectedKey || "Not detected";
  const genreDisplay = [genre, subgenre].filter(Boolean).join(" / ") || "Not set";
  const dawDisplay = DAW_LABELS[daw] || daw || "Not set";
  const stageDisplay = STAGE_LABELS[trackStage] || trackStage || "Not set";
  const moodDisplay = moodTags.length > 0 ? moodTags.join(", ") : "Not set";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-bold text-foreground font-sans uppercase tracking-widest mb-1">
          Session Summary
        </h3>
        <p className="text-xs text-muted font-sans">
          Review before launching your coaching session.
        </p>
      </div>

      <div className="bg-background/50 rounded-xl border border-border-subtle overflow-hidden">
        <SummaryRow
          icon={<Music2 className="w-4 h-4 text-primary" />}
          label="Track"
          value={`${fileName} — ${bpmDisplay} BPM, ${keyDisplay}`}
        />
        <SummaryRow
          icon={<Monitor className="w-4 h-4 text-primary" />}
          label="DAW"
          value={dawDisplay}
          empty={!daw}
        />
        <SummaryRow
          icon={<Library className="w-4 h-4 text-primary" />}
          label="Genre"
          value={genreDisplay}
          empty={!genre}
        />
        <SummaryRow
          icon={<Tag className="w-4 h-4 text-primary" />}
          label="Track Stage"
          value={`${stageDisplay}${moodDisplay !== "Not set" ? ` — ${moodDisplay}` : ""}`}
          empty={!trackStage}
        />
        {stuckDescription && (
          <SummaryRow
            icon={<MessageSquare className="w-4 h-4 text-primary" />}
            label="Where You're Stuck"
            value={stuckDescription}
          />
        )}
        {referenceTrack && (
          <SummaryRow
            icon={<Link2 className="w-4 h-4 text-primary" />}
            label="Reference"
            value={referenceTrack}
          />
        )}
      </div>
    </div>
  );
}
