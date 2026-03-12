import { Monitor } from "lucide-react";

interface DAWBadgeProps {
  daw: string;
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

export default function DAWBadge({ daw }: DAWBadgeProps) {
  const label = DAW_LABELS[daw] || daw || "Unknown DAW";

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface border border-border-subtle rounded-full text-xs font-semibold text-foreground">
      <Monitor className="w-3 h-3 text-muted" />
      {label}
    </div>
  );
}
