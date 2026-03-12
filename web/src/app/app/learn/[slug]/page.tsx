import { getModuleBySlug, learnModules, Dimension } from "@/data/learn-modules";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, CheckCircle2 } from "lucide-react";

const dimensionStyles: Record<Dimension, string> = {
  arrangement:
    "bg-primary/10 text-primary border border-primary/20",
  instrumentation:
    "bg-secondary/10 text-secondary border border-secondary/20",
  energy:
    "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20",
  rhythm:
    "bg-orange-400/10 text-orange-400 border border-orange-400/20",
  melody:
    "bg-purple-400/10 text-purple-400 border border-purple-400/20",
  transitions:
    "bg-green-400/10 text-green-400 border border-green-400/20",
};

const dimensionLabels: Record<Dimension, string> = {
  arrangement: "Arrangement",
  instrumentation: "Instrumentation",
  energy: "Energy",
  rhythm: "Rhythm",
  melody: "Melody",
  transitions: "Transitions",
};

export function generateStaticParams() {
  return learnModules.map((m) => ({ slug: m.slug }));
}

export default async function LearnModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const module = getModuleBySlug(slug);

  if (!module) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 pb-24 animate-fade-in">
      {/* Back link */}
      <Link
        href="/app/learn"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4" />
        Learning
      </Link>

      {/* Dimension pill */}
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${dimensionStyles[module.dimension]}`}
      >
        {dimensionLabels[module.dimension]}
      </span>

      {/* Title */}
      <h1 className="font-extrabold text-2xl text-foreground mt-3 leading-tight">
        {module.title}
      </h1>

      {/* Read time */}
      <p className="font-mono text-xs text-muted mt-1">
        {module.readTime} min read
      </p>

      {/* Content */}
      <div className="mt-8 flex flex-col gap-4">
        {module.content.map((block, index) => {
          if (block.type === "paragraph" && block.text) {
            return (
              <p
                key={index}
                className="font-sans text-sm text-foreground/80 leading-relaxed"
              >
                {block.text}
              </p>
            );
          }

          if (block.type === "heading" && block.text) {
            return (
              <h3
                key={index}
                className="font-sans font-bold text-base text-foreground mt-6 mb-2"
              >
                {block.text}
              </h3>
            );
          }

          if (block.type === "list" && block.items) {
            return (
              <ul key={index} className="space-y-1">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    className="font-sans text-sm text-foreground/80 leading-relaxed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary inline mr-2 shrink-0 -mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            );
          }

          return null;
        })}
      </div>

      {/* Back to Learning */}
      <div className="mt-12 pt-6 border-t border-border-subtle">
        <Link
          href="/app/learn"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Learning
        </Link>
      </div>
    </div>
  );
}
