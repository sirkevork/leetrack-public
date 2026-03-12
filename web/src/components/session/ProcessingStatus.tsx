import { Activity, CheckCircle2 } from "lucide-react";

type ProcessStep =
  | "uploading"
  | "detecting"
  | "analyzing"
  | "coaching"
  | "saving"
  | "done"
  | "error";

interface ProcessingStatusProps {
  step: ProcessStep;
  fileName: string;
  errorMessage?: string;
}

const STEP_MESSAGES: Record<ProcessStep, string> = {
  uploading: "Uploading your track...",
  detecting: "Detecting BPM and key...",
  analyzing: "Analyzing audio structure...",
  coaching: "Generating coaching feedback...",
  saving: "Saving session...",
  done: "Coaching session ready!",
  error: "Something went wrong",
};

const STEP_ORDER: ProcessStep[] = [
  "uploading",
  "detecting",
  "analyzing",
  "coaching",
  "saving",
  "done",
];

export default function ProcessingStatus({
  step,
  fileName,
  errorMessage,
}: ProcessingStatusProps) {
  const currentIndex = STEP_ORDER.indexOf(step);

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center gap-8">
      {/* Sonar Ring Animation */}
      {step !== "error" && step !== "done" && (
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 bg-primary/10 blur-[50px] rounded-full scale-150 pointer-events-none" />
          <div className="absolute w-32 h-32 border border-primary/20 rounded-full animate-[ping_2s_ease-in-out_infinite]" />
          <div className="absolute w-24 h-24 border border-secondary/20 rounded-full animate-[ping_2.5s_ease-in-out_infinite_0.5s]" />
          <div className="absolute w-16 h-16 border border-primary/40 rounded-full animate-[ping_3s_ease-in-out_infinite_1s]" />
          <div className="relative z-10 w-12 h-12 bg-primary rounded-full shadow-[0_0_30px_rgba(166,236,224,0.8)] flex items-center justify-center animate-pulse">
            <Activity className="w-6 h-6 text-background" />
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_20px_rgba(166,236,224,0.2)]">
          <CheckCircle2 className="w-8 h-8 text-primary" />
        </div>
      )}

      {step === "error" && (
        <div className="w-16 h-16 rounded-full bg-secondary/10 border border-secondary/30 flex items-center justify-center">
          <Activity className="w-8 h-8 text-secondary" />
        </div>
      )}

      <div>
        <p
          className={`text-base font-bold font-sans mb-2 ${
            step === "error" ? "text-secondary" : "text-foreground"
          }`}
        >
          {STEP_MESSAGES[step]}
        </p>
        {errorMessage && (
          <p className="text-sm text-secondary font-sans max-w-sm mx-auto">
            {errorMessage}
          </p>
        )}
        {step !== "error" && step !== "done" && (
          <p className="text-xs text-muted font-mono truncate max-w-xs mx-auto">
            {fileName}
          </p>
        )}
      </div>

      {/* Step progress indicators */}
      {step !== "error" && (
        <div className="flex items-center gap-2">
          {STEP_ORDER.filter((s) => s !== "done").map((s, i) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i < currentIndex
                  ? "bg-primary w-6"
                  : i === currentIndex
                  ? "bg-primary/60 w-4 animate-pulse"
                  : "bg-border-subtle w-3"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
