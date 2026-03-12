"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import PlaybackControls from "./PlaybackControls";

interface Section {
  name: string;
  timestamp_start: string;
  timestamp_end: string;
}

interface WaveformPlayerProps {
  audioUrl: string;
  sections?: Section[];
  onSectionClick?: (sectionName: string, timeSeconds: number) => void;
  seekToTime?: number | null;
}

// Convert "m:ss" timestamp string to seconds
function timestampToSeconds(ts: string): number {
  const parts = ts.split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

// Map a section name to its region fill color and label color
function getSectionColor(name: string): { fill: string; label: string } {
  const normalized = name.toLowerCase();
  if (normalized.includes("intro")) {
    return { fill: "rgba(166, 236, 224, 0.08)", label: "rgba(166, 236, 224, 0.7)" };
  }
  if (normalized.includes("verse") || normalized.includes("breakdown") || normalized.includes("break")) {
    return { fill: "rgba(139, 92, 246, 0.08)", label: "rgba(139, 92, 246, 0.7)" };
  }
  if (normalized.includes("build") || normalized.includes("pre")) {
    return { fill: "rgba(255, 165, 0, 0.08)", label: "rgba(255, 165, 0, 0.7)" };
  }
  if (normalized.includes("drop") || normalized.includes("chorus")) {
    return { fill: "rgba(255, 71, 87, 0.08)", label: "rgba(255, 71, 87, 0.7)" };
  }
  if (normalized.includes("bridge") || normalized.includes("outro")) {
    return { fill: "rgba(46, 213, 115, 0.08)", label: "rgba(46, 213, 115, 0.7)" };
  }
  // Fallback
  return { fill: "rgba(100, 116, 139, 0.08)", label: "rgba(100, 116, 139, 0.7)" };
}

// Pre-computed skeleton bar heights — sinusoidal pattern with deliberate variation
// so the placeholder looks like a plausible waveform silhouette, not noise.
const SKELETON_HEIGHTS = [
  30, 45, 60, 75, 85, 70, 55, 40, 30, 50, 72, 88, 65, 48, 35, 58,
  80, 90, 70, 52, 38, 62, 78, 86, 64, 46, 34, 56, 74, 84, 66, 50,
  36, 60, 76, 88, 68, 48, 32, 54, 72, 82, 62, 44, 30, 52, 70, 80,
];

export default function WaveformPlayer({
  audioUrl,
  sections = [],
  onSectionClick,
  seekToTime,
}: WaveformPlayerProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Initialize WaveSurfer
  useEffect(() => {
    if (!waveformRef.current || !audioUrl) return;

    let ws: any;

    const initWaveSurfer = async () => {
      try {
        // Dynamic import so WaveSurfer doesn't run during SSR
        const WaveSurfer = (await import("wavesurfer.js")).default;

        ws = WaveSurfer.create({
          container: waveformRef.current!,
          waveColor: "rgba(255, 255, 255, 0.12)",
          progressColor: "rgba(166, 236, 224, 0.85)",
          cursorColor: "rgba(166, 236, 224, 0.9)",
          cursorWidth: 2,
          barWidth: 2,
          barRadius: 2,
          barGap: 1,
          height: 100,
          normalize: true,
          interact: true,
        });

        wavesurferRef.current = ws;

        ws.on("ready", () => {
          setDuration(ws.getDuration());
          setIsReady(true);
          setIsLoading(false);
        });

        ws.on("timeupdate", (time: number) => {
          setCurrentTime(time);
        });

        ws.on("play", () => setIsPlaying(true));
        ws.on("pause", () => setIsPlaying(false));
        ws.on("finish", () => setIsPlaying(false));

        ws.on("error", () => {
          setLoadError(true);
          setIsLoading(false);
        });

        ws.load(audioUrl);
      } catch {
        setLoadError(true);
        setIsLoading(false);
      }
    };

    initWaveSurfer();

    return () => {
      if (ws) {
        ws.destroy();
      }
    };
  }, [audioUrl]);

  // Handle external seek (e.g., clicking a section card)
  useEffect(() => {
    if (
      seekToTime !== null &&
      seekToTime !== undefined &&
      wavesurferRef.current &&
      isReady &&
      duration > 0
    ) {
      const progress = seekToTime / duration;
      wavesurferRef.current.seekTo(Math.max(0, Math.min(1, progress)));
    }
  }, [seekToTime, isReady, duration]);

  const handlePlayPause = useCallback(() => {
    if (wavesurferRef.current && isReady) {
      wavesurferRef.current.playPause();
    }
  }, [isReady]);

  const handleSeek = useCallback(
    (progress: number) => {
      if (wavesurferRef.current && isReady && duration > 0) {
        wavesurferRef.current.seekTo(progress);
        setCurrentTime(progress * duration);
      }
    },
    [isReady, duration]
  );

  const handleSkipBack = useCallback(() => {
    if (wavesurferRef.current && isReady && duration > 0) {
      const newTime = Math.max(0, currentTime - 5);
      wavesurferRef.current.seekTo(newTime / duration);
      setCurrentTime(newTime);
    }
  }, [isReady, currentTime, duration]);

  const handleSkipForward = useCallback(() => {
    if (wavesurferRef.current && isReady && duration > 0) {
      const newTime = Math.min(duration, currentTime + 5);
      wavesurferRef.current.seekTo(newTime / duration);
      setCurrentTime(newTime);
    }
  }, [isReady, currentTime, duration]);

  const handleSpeedChange = useCallback(
    (newRate: number) => {
      setPlaybackRate(newRate);
      if (wavesurferRef.current && isReady) {
        wavesurferRef.current.setPlaybackRate(newRate);
      }
    },
    [isReady]
  );

  const handleSectionSeek = useCallback(
    (section: Section) => {
      const startSeconds = timestampToSeconds(section.timestamp_start);
      if (wavesurferRef.current && isReady && duration > 0) {
        wavesurferRef.current.seekTo(startSeconds / duration);
        setCurrentTime(startSeconds);
      }
      onSectionClick?.(section.name, startSeconds);
    },
    [isReady, duration, onSectionClick]
  );

  if (loadError) {
    return (
      <div className="w-full h-32 flex items-center justify-center bg-surface/30 rounded-xl border border-border-subtle text-muted text-sm font-mono">
        Audio playback unavailable
      </div>
    );
  }

  return (
    <>
      {/* Playhead glow — targets the cursor element WaveSurfer inserts into the DOM */}
      <style>{`
        .wavesurfer-cursor {
          background-color: rgba(166, 236, 224, 0.9) !important;
          box-shadow: 0 0 6px 1px rgba(166, 236, 224, 0.6) !important;
        }
      `}</style>

      <div className="flex flex-col gap-3 w-full">
        {/* Waveform Container */}
        <div
          className="relative w-full rounded-xl border border-border-subtle overflow-hidden"
          style={{ backgroundColor: "#0d0f14" }}
        >
          {/* Section region fills — rendered behind the waveform canvas */}
          {isReady && duration > 0 && sections.length > 0 && (
            <div className="absolute inset-x-0 top-0 bottom-[20px] pointer-events-none">
              {sections.map((section, i) => {
                const startSeconds = timestampToSeconds(section.timestamp_start);
                const endSeconds = timestampToSeconds(section.timestamp_end);
                const leftPercent = (startSeconds / duration) * 100;
                const widthPercent = ((endSeconds - startSeconds) / duration) * 100;
                const { fill } = getSectionColor(section.name);

                return (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                      backgroundColor: fill,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Skeleton loading state — 48 bars at pre-computed heights */}
          {isLoading && (
            <div className="absolute inset-0 flex items-end justify-around px-3 py-2 z-10">
              {SKELETON_HEIGHTS.map((heightPercent, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-sm"
                  style={{
                    width: "2px",
                    height: `${heightPercent}%`,
                    backgroundColor: "rgba(255, 255, 255, 0.06)",
                    animationDelay: `${i * 20}ms`,
                    // Ensure bars are visible even at minimum height
                    minHeight: "4px",
                  }}
                />
              ))}
            </div>
          )}

          {/* WaveSurfer canvas mount point */}
          <div
            ref={waveformRef}
            className="px-3 py-2"
            style={{ opacity: isLoading ? 0 : 1, transition: "opacity 200ms ease" }}
          />

          {/* Section label strip — below the waveform, above the bottom border */}
          {isReady && duration > 0 && sections.length > 0 ? (
            <div className="relative h-5 mx-3">
              {sections.map((section, i) => {
                const startSeconds = timestampToSeconds(section.timestamp_start);
                const endSeconds = timestampToSeconds(section.timestamp_end);
                const leftPercent = (startSeconds / duration) * 100;
                const widthPercent = ((endSeconds - startSeconds) / duration) * 100;
                const { label: labelColor } = getSectionColor(section.name);

                // Abbreviate label to 5 chars max so it fits in narrow regions
                const abbreviated = section.name.toUpperCase().slice(0, 5);

                return (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 flex items-center overflow-hidden cursor-pointer"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                    onClick={() => handleSectionSeek(section)}
                    title={section.name}
                  >
                    <span
                      className="text-[8px] font-mono uppercase tracking-widest whitespace-nowrap pl-1"
                      style={{ color: labelColor }}
                    >
                      {abbreviated}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Placeholder label strip while sections are loading */
            <div className="h-5 mx-3 animate-pulse rounded" style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }} />
          )}
        </div>

        {/* Playback Controls */}
        <PlaybackControls
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          isReady={isReady}
          playbackRate={playbackRate}
          sections={sections}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onSkipBack={handleSkipBack}
          onSkipForward={handleSkipForward}
          onSpeedChange={handleSpeedChange}
          onSectionSeek={handleSectionSeek}
        />
      </div>
    </>
  );
}
