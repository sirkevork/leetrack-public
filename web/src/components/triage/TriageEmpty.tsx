import Link from "next/link";
import { ListOrdered } from "lucide-react";

export default function TriageEmpty() {
  return (
    <div className="bg-surface/30 border border-border-subtle rounded-2xl p-12 flex flex-col items-center text-center">
      <ListOrdered className="w-8 h-8 text-muted/40 mb-4" />
      <h3 className="font-sans font-bold text-foreground text-base mb-2">
        Not enough tracks to triage
      </h3>
      <p className="font-sans text-sm text-muted mb-6 max-w-xs">
        Upload at least 2 unfinished tracks to get a ranked priority list.
      </p>
      <Link
        href="/app/new"
        className="bg-secondary text-white rounded-full px-5 py-2 text-sm font-semibold hover:opacity-90 transition-opacity"
      >
        Upload a track
      </Link>
    </div>
  );
}
