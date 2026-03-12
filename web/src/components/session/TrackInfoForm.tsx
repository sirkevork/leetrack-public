"use client";

import { RefreshCw } from "lucide-react";

interface TrackInfoFormProps {
  bpm: string;
  musicalKey: string;
  detectedBpm: string | null;
  detectedKey: string | null;
  onBpmChange: (bpm: string) => void;
  onKeyChange: (key: string) => void;
  isDetecting?: boolean;
}

const MUSIC_KEYS = [
  "C Major",
  "C# Major",
  "D Major",
  "D# Major",
  "E Major",
  "F Major",
  "F# Major",
  "G Major",
  "G# Major",
  "A Major",
  "A# Major",
  "B Major",
  "C Minor",
  "C# Minor",
  "D Minor",
  "D# Minor",
  "E Minor",
  "F Minor",
  "F# Minor",
  "G Minor",
  "G# Minor",
  "A Minor",
  "A# Minor",
  "B Minor",
];

export default function TrackInfoForm({
  bpm,
  musicalKey,
  detectedBpm,
  detectedKey,
  onBpmChange,
  onKeyChange,
  isDetecting = false,
}: TrackInfoFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-bold text-foreground font-sans uppercase tracking-widest mb-1">
          Track Info
        </h3>
        <p className="text-xs text-muted font-sans">
          Auto-detected from your audio. Override if needed.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* BPM */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground uppercase tracking-widest">
              BPM
            </label>
            {isDetecting && (
              <span className="flex items-center gap-1 text-[10px] text-muted font-mono">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Detecting...
              </span>
            )}
            {!isDetecting && detectedBpm && (
              <span className="text-[10px] text-muted font-mono">
                Detected: {detectedBpm}
              </span>
            )}
          </div>
          <input
            type="number"
            value={bpm}
            onChange={(e) => onBpmChange(e.target.value)}
            placeholder={detectedBpm || "e.g. 128"}
            className="w-full bg-background/50 border border-border-subtle rounded-lg px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
            min="40"
            max="300"
          />
        </div>

        {/* Key */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground uppercase tracking-widest">
              Key
            </label>
            {!isDetecting && detectedKey && (
              <span className="text-[10px] text-muted font-mono">
                Detected: {detectedKey}
              </span>
            )}
          </div>
          <select
            value={musicalKey}
            onChange={(e) => onKeyChange(e.target.value)}
            className="w-full bg-background/50 border border-border-subtle rounded-lg px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
          >
            <option value="">
              {detectedKey || "Select key..."}
            </option>
            {MUSIC_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
