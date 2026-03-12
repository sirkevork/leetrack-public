const STEPS = [
  {
    num: "1.",
    title: "Upload",
    description:
      "Drop your WIP track — WAV, MP3, FLAC, or individual stems. Select your DAW and genre. Tell the AI where you're stuck.",
  },
  {
    num: "2.",
    title: "Get Coached",
    description:
      "Understand exactly what section to build next and why. Section-by-section coaching in FL Studio terms, Ableton terms — yours.",
  },
  {
    num: "3.",
    title: "Finish",
    description:
      "Get a Completion Score (0–100%) that shows exactly what's missing. Check off suggestions, re-upload, watch the score climb.",
  },
];

export default function HowItWorks() {
  return (
    <section className="how-it-works-section w-full py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Eyebrow */}
        <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4">
          How It Works
        </p>

        {/* Section heading */}
        <h2
          className="font-sans font-extrabold tracking-tight text-foreground mb-20"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
        >
          From stuck loop to finished track.
        </h2>

        {/* Numbered steps — Victor Berbel pattern */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          {STEPS.map(({ num, title, description }) => (
            <div key={num} className="how-it-works-step relative group">
              {/* Large faded number */}
              <span className="absolute -top-14 -left-2 font-sans font-extrabold text-[7rem] leading-none text-primary/15 select-none group-hover:text-primary/30 transition-colors duration-300">
                {num}
              </span>

              {/* Content */}
              <div className="relative pt-14">
                <h3 className="text-2xl font-bold text-foreground mb-4">{title}</h3>
                <p className="text-base text-muted leading-relaxed max-w-[280px]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
