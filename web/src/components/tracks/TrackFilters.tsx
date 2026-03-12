"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useCallback, useTransition } from "react";

interface TrackFiltersProps {
  totalCount: number;
}

// Filter and sort toolbar for the /app/tracks page.
// Uses URL search params for state so filters survive navigation and SSR.
export default function TrackFilters({ totalCount }: TrackFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const q = searchParams.get("q") || "";
  const filter = searchParams.get("filter") || "all";
  const sort = searchParams.get("sort") || "newest";

  // Whether any non-default filter is active
  const hasActiveFilters = q !== "" || filter !== "all" || sort !== "newest";

  // Push updated search params to the URL without a full page reload
  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      startTransition(() => {
        router.push(`/app/tracks?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  const resetFilters = useCallback(() => {
    startTransition(() => {
      router.push("/app/tracks");
    });
  }, [router]);

  return (
    <div
      className={`bg-surface/20 border border-border-subtle rounded-xl p-3 mb-6 transition-opacity ${
        isPending ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      {/* Row 1 on mobile: search full-width. Row 2: genre filter + sort */}
      <div className="flex flex-wrap gap-2">
        {/* Search input */}
        <div className="relative flex-1 min-w-[180px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          />
          <input
            defaultValue={q}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateParams({ q: (e.target as HTMLInputElement).value });
              }
            }}
            onBlur={(e) => updateParams({ q: e.target.value })}
            placeholder="Search tracks... (press Enter)"
            className="w-full text-sm rounded-lg pl-8 pr-4 py-2 outline-none transition-all placeholder:text-muted/50 focus:border-primary/50"
            style={{
              background: "var(--surface-input)",
              border: "1px solid var(--border-subtle-color)",
              color: "var(--fg-color)",
            }}
          />
        </div>

        {/* Status filter */}
        <div className="relative flex items-center">
          <SlidersHorizontal
            size={14}
            className="absolute left-3 text-muted pointer-events-none"
          />
          <select
            value={filter}
            onChange={(e) => updateParams({ filter: e.target.value })}
            className="appearance-none text-sm rounded-lg pl-8 pr-8 py-2 outline-none cursor-pointer focus:border-primary/50 transition-all"
            style={{
              background: "var(--surface-input)",
              border: "1px solid var(--border-subtle-color)",
              color: "var(--fg-color)",
            }}
          >
            <option value="all">All Tracks</option>
            <option value="in_progress">In Progress (&lt;80%)</option>
            <option value="finished">Finished (80%+)</option>
          </select>
        </div>

        {/* Sort order */}
        <select
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className="appearance-none text-sm rounded-lg px-4 py-2 outline-none cursor-pointer focus:border-primary/50 transition-all"
          style={{
            background: "var(--surface-input)",
            border: "1px solid var(--border-subtle-color)",
            color: "var(--fg-color)",
          }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="score_high">Highest Score</option>
          <option value="score_low">Lowest Score</option>
        </select>

        {/* Track count label */}
        <div className="flex items-center px-1">
          <span className="font-mono text-[10px] text-muted/60 uppercase tracking-widest whitespace-nowrap">
            {totalCount} track{totalCount !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Active filters chip — only shown when a non-default filter is set */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg font-mono text-[10px] uppercase tracking-widest text-primary border border-primary/40 bg-primary/10 transition-all hover:opacity-80"
          >
            <X size={11} />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
