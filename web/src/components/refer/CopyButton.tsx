"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyButton({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers that block clipboard API
      const el = document.createElement("textarea");
      el.value = link;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Read-only link display */}
      <div className="flex-1 bg-background/60 border border-border-subtle rounded-xl px-3 py-2.5 font-mono text-xs text-muted truncate select-all">
        {link}
      </div>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        className={`shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
          copied
            ? "bg-primary/20 border border-primary/40 text-primary"
            : "bg-primary text-background hover:bg-primary/90 shadow-[0_0_12px_rgba(166,236,224,0.2)] hover:shadow-[0_0_18px_rgba(166,236,224,0.35)]"
        }`}
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Copied
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            Copy
          </>
        )}
      </button>
    </div>
  );
}
