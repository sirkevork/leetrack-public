"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Timer, Pause, Play, Square, Plus, X } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TimerState = "idle" | "setup" | "running" | "paused" | "expired";

interface PersistedTimer {
  goalText: string;
  totalSeconds: number;
  startTimestamp: number; // Unix ms at which the timer was (last) started
  paused: boolean;
  pausedAt: number | null; // Unix ms when pause began; null if running
}

interface SessionTimerProps {
  trackName: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const DURATION_OPTIONS = [15, 30, 45, 60, 90] as const;

// Slugify the track name so it's safe as a localStorage key
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

function storageKey(trackName: string): string {
  return `leetrack_timer_${slugify(trackName)}`;
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Pick one of three nudge messages at random on timer expiry
const NUDGE_MESSAGES = [
  (goal: string) =>
    `You set out to finish "${goal}". Does the track have what it needs? If yes, commit. Don't tweak further.`,
  (goal: string) =>
    `Your goal was "${goal}". Good enough beats perfect. What's one last thing to lock in?`,
  (goal: string) =>
    `Time's up on "${goal}". If you're still going, that's fine — but ask: are you improving it, or just avoiding finishing?`,
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// SessionTimer Component
// ─────────────────────────────────────────────────────────────────────────────

export default function SessionTimer({ trackName }: SessionTimerProps) {
  // ── Core state ────────────────────────────────────────────────────────────
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [goalText, setGoalText] = useState("");
  const [selectedDuration, setSelectedDuration] = useState<number>(30);

  // Remaining seconds when running / paused
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  // Total seconds for the current goal (needed for % calculation)
  const [totalSeconds, setTotalSeconds] = useState(0);

  // The nudge message shown on expiry — chosen once at expiry time
  const [nudgeMessage, setNudgeMessage] = useState("");

  // Brief "Nice work" confirmation after "I'm done"
  const [showDoneConfirmation, setShowDoneConfirmation] = useState(false);

  // Ref holding the start timestamp and pause offset so the interval stays accurate
  const startTimestampRef = useRef<number>(0);
  const pausedSecondsConsumedRef = useRef<number>(0); // total seconds already elapsed before this run segment

  // ── Persist / restore ────────────────────────────────────────────────────

  const persistTimer = useCallback(
    (
      goal: string,
      total: number,
      startTs: number,
      paused: boolean,
      pausedAt: number | null
    ) => {
      const payload: PersistedTimer = {
        goalText: goal,
        totalSeconds: total,
        startTimestamp: startTs,
        paused,
        pausedAt,
      };
      try {
        localStorage.setItem(storageKey(trackName), JSON.stringify(payload));
      } catch {
        // localStorage may be unavailable in some environments — fail silently
      }
    },
    [trackName]
  );

  const clearPersistedTimer = useCallback(() => {
    try {
      localStorage.removeItem(storageKey(trackName));
    } catch {
      // ignore
    }
  }, [trackName]);

  // On mount — try to restore a saved timer
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(trackName));
      if (!raw) return;

      const saved: PersistedTimer = JSON.parse(raw);

      // Discard if saved timer is older than 24 hours
      const ageMs = Date.now() - saved.startTimestamp;
      if (ageMs > 24 * 60 * 60 * 1000) {
        clearPersistedTimer();
        return;
      }

      // Restore goal and total
      setGoalText(saved.goalText);
      setTotalSeconds(saved.totalSeconds);
      setSelectedDuration(Math.round(saved.totalSeconds / 60));

      if (saved.paused && saved.pausedAt !== null) {
        // Timer was paused — compute how many seconds elapsed up to the pause
        const elapsedAtPause = Math.floor(
          (saved.pausedAt - saved.startTimestamp) / 1000
        );
        const remaining = Math.max(0, saved.totalSeconds - elapsedAtPause);

        startTimestampRef.current = saved.startTimestamp;
        pausedSecondsConsumedRef.current = elapsedAtPause;

        setRemainingSeconds(remaining);
        setTimerState(remaining === 0 ? "expired" : "paused");

        if (remaining === 0) {
          const msg = NUDGE_MESSAGES[Math.floor(Math.random() * NUDGE_MESSAGES.length)];
          setNudgeMessage(msg(saved.goalText));
        }
      } else {
        // Timer was running — calculate how much time has elapsed since startTimestamp
        const elapsedSinceStart = Math.floor(
          (Date.now() - saved.startTimestamp) / 1000
        );
        const remaining = Math.max(0, saved.totalSeconds - elapsedSinceStart);

        startTimestampRef.current = saved.startTimestamp;
        pausedSecondsConsumedRef.current = 0;

        setRemainingSeconds(remaining);

        if (remaining === 0) {
          setTimerState("expired");
          const msg = NUDGE_MESSAGES[Math.floor(Math.random() * NUDGE_MESSAGES.length)];
          setNudgeMessage(msg(saved.goalText));
        } else {
          setTimerState("running");
        }
      }
    } catch {
      clearPersistedTimer();
    }
    // Only run on mount — trackName is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Countdown interval ───────────────────────────────────────────────────

  useEffect(() => {
    if (timerState !== "running") return;

    const interval = setInterval(() => {
      const elapsedSeconds = Math.floor(
        (Date.now() - startTimestampRef.current) / 1000
      ) + pausedSecondsConsumedRef.current;

      const remaining = Math.max(0, totalSeconds - elapsedSeconds);
      setRemainingSeconds(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        setTimerState("expired");
        // Pick a nudge message — goalText is captured from closure; use the ref form to be safe
        setNudgeMessage((prev) => {
          if (prev) return prev; // already set (shouldn't happen, but guard)
          const msg = NUDGE_MESSAGES[Math.floor(Math.random() * NUDGE_MESSAGES.length)];
          return msg(goalText);
        });
        clearPersistedTimer();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timerState, totalSeconds, goalText, clearPersistedTimer]);

  // ── Actions ──────────────────────────────────────────────────────────────

  const handleStartTimer = () => {
    const total = selectedDuration * 60;
    const now = Date.now();

    setTotalSeconds(total);
    setRemainingSeconds(total);
    startTimestampRef.current = now;
    pausedSecondsConsumedRef.current = 0;
    setTimerState("running");
    setNudgeMessage("");

    persistTimer(goalText, total, now, false, null);
  };

  const handlePause = () => {
    const pausedAt = Date.now();
    // Capture how many seconds had elapsed in this run segment
    const elapsedThisSegment = Math.floor(
      (pausedAt - startTimestampRef.current) / 1000
    );
    pausedSecondsConsumedRef.current += elapsedThisSegment;
    // Move startTimestamp forward so the elapsed calc stays sane after resume
    startTimestampRef.current = pausedAt;

    setTimerState("paused");
    persistTimer(goalText, totalSeconds, pausedAt, true, pausedAt);
  };

  const handleResume = () => {
    const now = Date.now();
    startTimestampRef.current = now;
    // pausedSecondsConsumedRef already holds elapsed before pause — don't add again

    setTimerState("running");
    persistTimer(goalText, totalSeconds, now, false, null);
  };

  const handleStop = () => {
    setTimerState("idle");
    setGoalText("");
    setNudgeMessage("");
    setRemainingSeconds(0);
    setTotalSeconds(0);
    clearPersistedTimer();
  };

  // "Keep going" — restart with same goal and same duration
  const handleKeepGoing = () => {
    const total = totalSeconds;
    const now = Date.now();

    setRemainingSeconds(total);
    startTimestampRef.current = now;
    pausedSecondsConsumedRef.current = 0;
    setTimerState("running");
    setNudgeMessage("");

    persistTimer(goalText, total, now, false, null);
  };

  // "I'm done" — clear timer, show brief confirmation, then collapse to idle
  const handleDone = () => {
    clearPersistedTimer();
    setTimerState("idle");
    setNudgeMessage("");
    setShowDoneConfirmation(true);

    setTimeout(() => {
      setShowDoneConfirmation(false);
      setGoalText("");
      setRemainingSeconds(0);
      setTotalSeconds(0);
    }, 2000);
  };

  // ── Derived display values ────────────────────────────────────────────────

  const percentRemaining = totalSeconds > 0 ? remainingSeconds / totalSeconds : 1;

  // Color transitions based on remaining time
  const countdownColorClass =
    percentRemaining > 0.5
      ? "text-primary"
      : percentRemaining > 0.25
      ? "text-yellow-400"
      : "text-orange-400 animate-pulse";

  // ── Idle / done confirmation state ───────────────────────────────────────

  if (timerState === "idle") {
    if (showDoneConfirmation) {
      return (
        <div className="bg-surface/40 border border-border-subtle rounded-xl px-4 py-3 mx-6 mt-4">
          <p className="text-xs font-bold text-primary font-mono text-center">
            Nice work — track that as done.
          </p>
        </div>
      );
    }

    return (
      <div className="bg-surface/40 border border-border-subtle rounded-xl px-4 py-3 mx-6 mt-4">
        <div className="flex items-center gap-2">
          <Timer className="w-3.5 h-3.5 text-muted shrink-0" />
          <span className="text-xs text-muted font-mono flex-1">Set a goal timer</span>
          <button
            onClick={() => setTimerState("setup")}
            aria-label="Set a goal timer"
            className="text-muted hover:text-foreground transition-colors leading-none"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // ── Setup state ──────────────────────────────────────────────────────────

  if (timerState === "setup") {
    return (
      <div className="bg-surface/40 border border-border-subtle rounded-xl px-4 py-3 mx-6 mt-4 flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="w-3.5 h-3.5 text-muted shrink-0" />
            <span className="text-xs text-muted font-mono">Goal timer</span>
          </div>
          <button
            onClick={() => setTimerState("idle")}
            aria-label="Close"
            className="text-muted hover:text-foreground transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Goal text input */}
        <input
          type="text"
          value={goalText}
          onChange={(e) => setGoalText(e.target.value)}
          placeholder="e.g. Finish the chorus arrangement"
          className="bg-surface border border-border-subtle rounded-lg px-3 py-1.5 text-sm w-full placeholder:text-muted/50 text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-colors"
          onKeyDown={(e) => {
            if (e.key === "Enter" && goalText.trim()) handleStartTimer();
          }}
        />

        {/* Duration pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {DURATION_OPTIONS.map((mins) => (
            <button
              key={mins}
              onClick={() => setSelectedDuration(mins)}
              className={`border rounded-full font-mono text-[11px] px-3 py-1 cursor-pointer transition-colors ${
                selectedDuration === mins
                  ? "bg-primary/15 text-primary border-primary/40"
                  : "bg-transparent text-muted border-border-subtle hover:text-foreground hover:border-border-subtle/80"
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>

        {/* Start button */}
        <button
          onClick={handleStartTimer}
          disabled={!goalText.trim()}
          className="bg-secondary text-white text-xs font-semibold rounded-full px-4 py-1.5 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed self-start"
        >
          Start Timer
        </button>
      </div>
    );
  }

  // ── Expired state ────────────────────────────────────────────────────────

  if (timerState === "expired") {
    return (
      <div className="bg-surface/60 border border-border-subtle rounded-xl p-4 mx-6 mt-4">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">
          Time check — how&apos;s it going?
        </p>
        <p className="text-sm text-muted font-sans leading-relaxed mt-1 mb-3">
          {nudgeMessage}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={handleKeepGoing}
            className="bg-surface border border-border-subtle text-xs font-semibold rounded-full px-4 py-1.5 text-foreground hover:border-primary/40 transition-colors"
          >
            Keep going
          </button>
          <button
            onClick={handleDone}
            className="bg-secondary text-white text-xs font-semibold rounded-full px-4 py-1.5 hover:opacity-90 transition-opacity"
          >
            I&apos;m done
          </button>
        </div>
      </div>
    );
  }

  // ── Running / Paused state ───────────────────────────────────────────────

  return (
    <div className="bg-surface/40 border border-border-subtle rounded-xl px-4 py-3 mx-6 mt-4">
      <div className="flex items-center gap-3">
        {/* Countdown */}
        <span className={`font-mono text-2xl font-black tabular-nums leading-none ${countdownColorClass}`}>
          {formatCountdown(remainingSeconds)}
        </span>

        {/* Goal label */}
        <span className="text-xs text-muted italic truncate flex-1 max-w-[200px]">
          {goalText || "Focus session"}
        </span>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {/* Pause / Resume */}
          <button
            onClick={timerState === "running" ? handlePause : handleResume}
            aria-label={timerState === "running" ? "Pause timer" : "Resume timer"}
            className="text-muted hover:text-foreground transition-colors"
          >
            {timerState === "running" ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Stop */}
          <button
            onClick={handleStop}
            aria-label="Stop and clear timer"
            className="text-muted hover:text-foreground transition-colors"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
