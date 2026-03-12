"use client";

import { useState } from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";

interface Section {
  name: string;
  timestamp_start: string;
  timestamp_end: string;
}

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isReady: boolean;
  playbackRate?: number;
  sections?: Section[];
  onPlayPause: () => void;
  onSeek: (progress: number) => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  onSpeedChange?: (rate: number) => void;
  onSectionSeek?: (section: Section) => void;
}

const SPEED_STEPS = [0.75, 1, 1.25, 1.5] as const;

function formatTime(seconds: number): string {
  if (!isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Determine which section the current playhead position falls within
function timestampToSeconds(ts: string): number {
  const parts = ts.split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function getActiveSection(sections: Section[], currentTime: number): string | null {
  for (const section of sections) {
    const start = timestampToSeconds(section.timestamp_start);
    const end = timestampToSeconds(section.timestamp_end);
    if (currentTime >= start && currentTime < end) {
      return section.name;
    }
  }
  return null;
}

export default function PlaybackControls({
  isPlaying,
  currentTime,
  duration,
  isReady,
  playbackRate = 1,
  sections = [],
  onPlayPause,
  onSeek,
  onSkipBack,
  onSkipForward,
  onSpeedChange,
  onSectionSeek,
}: PlaybackControlsProps) {
  const progress = duration > 0 ? currentTime / duration : 0;
  const activeSection = getActiveSection(sections, currentTime);

  const handleSpeedCycle = () => {
    const currentIndex = SPEED_STEPS.indexOf(playbackRate as typeof SPEED_STEPS[number]);
    const nextIndex = (currentIndex + 1) % SPEED_STEPS.length;
    onSpeedChange?.(SPEED_STEPS[nextIndex]);
  };

  const formatSpeedLabel = (rate: number) => {
    // Show as integer when whole number (e.g. "1x"), one decimal otherwise ("0.75x" → "0.75x")
    return rate === 1 ? "1x" : `${rate}x`;
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Main controls row */}
      <div className="flex items-center gap-3">
        {/* Skip Back −5s */}
        <button
          onClick={onSkipBack}
          disabled={!isReady}
          className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Skip back 5 seconds"
        >
          <SkipBack size={16} />
        </button>

        {/* Play / Pause Button */}
        <button
          onClick={onPlayPause}
          disabled={!isReady}
          className="w-9 h-9 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary hover:bg-primary/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_8px_rgba(166,236,224,0.1)] hover:shadow-[0_0_12px_rgba(166,236,224,0.2)]"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-primary" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-primary ml-0.5" />
          )}
        </button>

        {/* Skip Forward +5s */}
        <button
          onClick={onSkipForward}
          disabled={!isReady}
          className="w-7 h-7 flex items-center justify-center text-muted hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Skip forward 5 seconds"
        >
          <SkipForward size={16} />
        </button>

        {/* Current time */}
        <span className="text-xs font-mono text-muted w-10 shrink-0 tabular-nums">
          {formatTime(currentTime)}
        </span>

        {/* Progress Scrubber */}
        <div className="flex-1 relative">
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={progress}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            disabled={!isReady}
            className="w-full h-1.5 appearance-none rounded-full cursor-pointer disabled:cursor-not-allowed"
            style={{
              background: `linear-gradient(to right, rgba(166,236,224,0.8) ${progress * 100}%, rgba(255,255,255,0.1) ${progress * 100}%)`,
            }}
          />
        </div>

        {/* Duration */}
        <span className="text-xs font-mono text-muted w-10 text-right shrink-0 tabular-nums">
          {formatTime(duration)}
        </span>

        {/* Speed cycle button */}
        <button
          onClick={handleSpeedCycle}
          disabled={!isReady}
          className="text-[10px] font-mono text-muted hover:text-primary border border-border-subtle hover:border-primary/40 rounded px-1.5 py-0.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed min-w-[32px] text-center"
          aria-label={`Playback speed: ${formatSpeedLabel(playbackRate)}. Click to cycle.`}
          title="Cycle playback speed"
        >
          {formatSpeedLabel(playbackRate)}
        </button>
      </div>

      {/* Section jump chip strip — only shown when sections are available */}
      {sections.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
          {sections.map((section, i) => {
            const isActive = activeSection === section.name;
            return (
              <button
                key={i}
                onClick={() => onSectionSeek?.(section)}
                disabled={!isReady}
                className={[
                  "shrink-0 rounded-full text-[9px] font-mono uppercase px-2 py-0.5 border transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap",
                  isActive
                    ? "border-primary/40 text-primary bg-primary/5"
                    : "bg-surface border-border-subtle text-muted hover:text-foreground hover:border-border-subtle/60",
                ].join(" ")}
                aria-label={`Jump to ${section.name}`}
              >
                {section.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
