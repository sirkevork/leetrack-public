import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Lock, Search } from "lucide-react";
import { GENRES, getGenresByCategory, FREE_ACCESSIBLE_GENRES } from "@/data/genres";
import GenreCard from "@/components/genres/GenreCard";

export default async function GenrePage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, is_pro")
    .eq("id", user.id)
    .single();

  const tier = profile?.subscription_tier || (profile?.is_pro ? "pro" : "free");
  const isPro = tier === "pro" || tier === "studio";

  const q = searchParams.q?.toLowerCase() || "";
  const byCategory = getGenresByCategory();

  const categoryOrder = ["Electronic", "Hip Hop", "Pop & R&B", "Rock & Alt", "World", "Other"];

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-sans font-bold text-2xl text-foreground tracking-tight">
          Genre Library
        </h1>
        <p className="font-sans text-sm text-muted mt-1">
          Arrangement templates, instrument guides, and production tips for{" "}
          {GENRES.length}+ genres
        </p>
      </div>

      {/* Search */}
      <form className="mb-6" method="get">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search genres..."
            className="w-full bg-surface/20 border border-border-subtle rounded-full pl-9 pr-4 py-2 font-sans text-sm text-foreground focus:border-primary/50 outline-none transition-all placeholder:text-muted/50"
          />
        </div>
      </form>

      {/* Free tier notice */}
      {!isPro && (
        <div className="mb-6 p-4 rounded-xl bg-surface/40 border border-border-subtle flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-muted shrink-0" />
            <p className="font-sans text-sm text-muted">
              Free plan includes{" "}
              <span className="text-foreground font-semibold">
                {FREE_ACCESSIBLE_GENRES.length} genres
              </span>
              . Upgrade to Pro for full access to all {GENRES.length}+ genres.
            </p>
          </div>
          <Link
            href="/pricing"
            className="shrink-0 px-4 py-2 rounded-full bg-primary text-background font-sans font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            Upgrade
          </Link>
        </div>
      )}

      {/* Genre groups */}
      {(() => {
        let runningIndex = 0;
        return categoryOrder.map((category) => {
          let genres = byCategory[category];
          if (!genres || genres.length === 0) return null;

          // Filter by search query
          if (q) {
            genres = genres.filter(
              (g) =>
                g.name.toLowerCase().includes(q) ||
                g.description.toLowerCase().includes(q)
            );
            if (genres.length === 0) return null;
          }

          return (
            <div key={category} className="mb-8">
              {/* Category section header — design system style */}
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted mb-3 mt-6">
                {category}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {genres.map((genre) => {
                  const isLocked = !isPro && !FREE_ACCESSIBLE_GENRES.includes(genre.slug);
                  const cardIndex = runningIndex++;
                  return (
                    <div
                      key={genre.slug}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${Math.min(cardIndex * 40, 200)}ms` }}
                    >
                      <GenreCard
                        slug={genre.slug}
                        name={genre.name}
                        bpmRange={genre.bpmRange}
                        coreInstruments={genre.coreInstruments}
                        energyCurve={genre.energyCurve}
                        category={genre.category}
                        isLocked={isLocked}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        });
      })()}

      {/* No results */}
      {q &&
        categoryOrder.every((cat) => {
          const genres = byCategory[cat] || [];
          return !genres.some(
            (g) =>
              g.name.toLowerCase().includes(q) ||
              g.description.toLowerCase().includes(q)
          );
        }) && (
          <div className="text-center py-12">
            <p className="font-sans text-muted">
              No genres match &ldquo;{q}&rdquo;
            </p>
            <Link
              href="/app/genres"
              className="mt-2 inline-block text-primary font-sans text-sm font-semibold hover:underline"
            >
              Clear search
            </Link>
          </div>
        )}
    </div>
  );
}
