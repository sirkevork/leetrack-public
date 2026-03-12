"use client";

import { Check } from "lucide-react";

interface DAWSelectorProps {
  selectedDaw: string;
  onSelect: (dawId: string) => void;
}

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

export default function DAWSelector({ selectedDaw, onSelect }: DAWSelectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="text-sm font-bold text-foreground font-sans uppercase tracking-widest mb-1">
          Your DAW
        </h3>
        <p className="text-xs text-muted font-sans">
          All coaching instructions will be written for your specific DAW.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {DAWS.map((daw) => (
          <button
            key={daw.id}
            onClick={() => onSelect(daw.id)}
            className={`relative px-3 py-3 rounded-xl text-xs font-semibold font-sans text-left transition-all border ${
              selectedDaw === daw.id
                ? "bg-primary/10 border-primary/50 text-primary shadow-[0_0_10px_rgba(166,236,224,0.08)]"
                : "bg-background/50 border-border-subtle text-muted hover:border-primary/20 hover:text-foreground"
            }`}
          >
            {selectedDaw === daw.id && (
              <Check className="w-3 h-3 absolute top-1.5 right-1.5 text-primary" />
            )}
            {daw.label}
          </button>
        ))}
      </div>
    </div>
  );
}
