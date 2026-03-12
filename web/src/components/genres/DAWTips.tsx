"use client";

import { useState } from "react";

interface DAWTipsProps {
  tips: Record<string, string[]>;
}

// Tabbed DAW tips panel. Requires client-side state for the active tab.
// Renders one tab per DAW and lists that DAW's tips as actionable bullets.
export default function DAWTips({ tips }: DAWTipsProps) {
  const daws = Object.keys(tips);
  const [activeDaw, setActiveDaw] = useState(daws[0] ?? "");

  if (daws.length === 0) return null;

  const activeTips = tips[activeDaw] ?? [];

  return (
    <div>
      {/* Tab row */}
      <div className="flex flex-wrap gap-2 mb-4">
        {daws.map((daw) => (
          <button
            key={daw}
            onClick={() => setActiveDaw(daw)}
            className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all border ${
              activeDaw === daw
                ? "bg-primary/20 border-primary/40 text-primary"
                : "bg-background/60 border-border-subtle text-muted hover:border-border-subtle/80 hover:text-foreground"
            }`}
          >
            {daw}
          </button>
        ))}
      </div>

      {/* Tips list for the active DAW */}
      <ul className="space-y-3">
        {activeTips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-primary mt-0.5 text-xs shrink-0 font-mono">
              &#9670;
            </span>
            <p className="font-sans text-sm text-muted leading-relaxed">{tip}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
