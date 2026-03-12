import { createClient } from "@/utils/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Music2, Clock, Check, AlertTriangle, Disc3 } from "lucide-react";
import { getGenreBySlug, FREE_ACCESSIBLE_GENRES } from "@/data/genres";
import ArrangementTimeline from "@/components/genres/ArrangementTimeline";
import ReferenceEnergyCurve from "@/components/genres/ReferenceEnergyCurve";
import DAWTips from "@/components/genres/DAWTips";

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function GenreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const genre = getGenreBySlug(slug);
  if (!genre) return notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, is_pro")
    .eq("id", user.id)
    .single();

  const tier = profile?.subscription_tier || (profile?.is_pro ? "pro" : "free");
  const isPro = tier === "pro" || tier === "studio";
  const isLocked = !isPro && !FREE_ACCESSIBLE_GENRES.includes(genre.slug);

  if (isLocked) {
    redirect(`/pricing?reason=genre`);
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Back */}
      <Link
        href="/app/genres"
        className="flex items-center gap-1.5 text-muted hover:text-foreground font-sans text-sm font-semibold transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Genre Library
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="font-sans font-bold text-3xl text-foreground tracking-tight">
            {genre.name}
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 font-mono text-[10px] text-primary uppercase tracking-wider">
              {genre.bpmRange[0]}–{genre.bpmRange[1]} BPM
            </span>
          </div>
        </div>
        <p className="font-sans text-sm text-muted leading-relaxed max-w-xl">
          {genre.description}
        </p>
      </div>

      {/* Core instruments */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Music2 className="w-3.5 h-3.5 text-primary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Core Instruments
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {genre.coreInstruments.map((inst, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-full bg-surface/40 border border-border-subtle font-sans text-xs text-foreground"
            >
              {inst}
            </span>
          ))}
        </div>
      </section>

      {/* Arrangement template */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-3.5 h-3.5 text-secondary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Arrangement Template
          </h2>
        </div>
        {/* Horizontal scroll on mobile so the timeline never wraps awkwardly */}
        <div className="bg-surface/30 rounded-xl border border-border-subtle p-4 mb-4">
          <ArrangementTimeline sections={genre.arrangementTemplate as any} />
        </div>
      </section>

      {/* Energy curve */}
      {genre.energyCurve && genre.energyCurve.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Disc3 className="w-3.5 h-3.5 text-muted" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
              Typical Energy Curve
            </h2>
          </div>
          <div className="bg-surface/30 rounded-xl border border-border-subtle p-3">
            <ReferenceEnergyCurve curve={genre.energyCurve} />
          </div>
        </section>
      )}

      {/* Must-have elements */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Check className="w-3.5 h-3.5 text-green-400" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Must-Have Elements
          </h2>
        </div>
        <div className="space-y-2">
          {genre.mustHaveElements.map((el, i) => (
            <div
              key={i}
              className="flex items-start gap-3 bg-surface/20 border border-border-subtle rounded-lg px-4 py-2.5"
            >
              <Check className="w-3.5 h-3.5 text-primary/60 mt-0.5 shrink-0" />
              <p className="font-sans text-sm text-foreground">{el}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Common mistakes */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
            Common Mistakes to Avoid
          </h2>
        </div>
        <div className="space-y-2">
          {genre.commonMistakes.map((mistake, i) => (
            <div
              key={i}
              className="flex items-start gap-3 bg-surface/20 border border-border-subtle rounded-lg px-4 py-2.5"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
              <p className="font-sans text-sm text-muted">{mistake}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DAW Tips */}
      {genre.dawTips && Object.keys(genre.dawTips).length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Music2 className="w-3.5 h-3.5 text-muted" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
              DAW-Specific Tips
            </h2>
          </div>
          <div className="bg-surface/30 border border-border-subtle rounded-xl p-4">
            <DAWTips tips={genre.dawTips} />
          </div>
        </section>
      )}

      {/* Reference tracks */}
      {genre.referenceTracks && genre.referenceTracks.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Disc3 className="w-3.5 h-3.5 text-muted" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted">
              Reference Tracks
            </h2>
          </div>
          <div className="space-y-2">
            {genre.referenceTracks.map((ref, i) => (
              <div
                key={i}
                className="bg-surface/30 border border-border-subtle rounded-xl p-4"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-sans text-sm">
                    <span className="font-bold text-foreground">{ref.artist}</span>
                    {" — "}
                    <span className="italic text-foreground">{ref.title}</span>
                  </p>
                  <span className="font-mono text-[11px] text-muted shrink-0">
                    {ref.year}
                  </span>
                </div>
                <p className="font-sans text-sm text-secondary leading-relaxed">
                  {ref.whyReference}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 flex items-center justify-between gap-4">
        <div>
          <p className="font-sans font-bold text-foreground mb-1">
            Ready to make a {genre.name} track?
          </p>
          <p className="font-sans text-xs text-muted">
            Upload your WIP and get AI coaching specific to {genre.name} conventions.
          </p>
        </div>
        <Link
          href="/app/new"
          className="shrink-0 px-4 py-2.5 rounded-full bg-primary text-background font-sans font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Start Session
        </Link>
      </div>
    </div>
  );
}
