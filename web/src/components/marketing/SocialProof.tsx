import { Quote } from "lucide-react";

const STATS = [
  { value: "4,200+", label: "producers" },
  { value: "62%", label: "avg. completion gain" },
  { value: "9 DAWs", label: "supported" },
];

const TESTIMONIALS = [
  {
    quote:
      "I had this future bass track sitting for 4 months. The coaching literally told me 'add a breakdown after the first drop and strip it to just the pad and piano.' I did it in 20 minutes and the track felt finished.",
    name: "Marcus T.",
    tag: "Future Bass · Ableton",
    scoreBefore: 38,
    scoreAfter: 87,
  },
  {
    quote:
      "The DAW-specific instructions are what made the difference. It told me exactly which knob to automate in FL Studio and why. Not generic advice — actual steps I could follow immediately.",
    name: "Sophia R.",
    tag: "Trap · FL Studio",
    scoreBefore: 45,
    scoreAfter: 91,
  },
  {
    quote:
      "Finally something that coaches arrangement instead of just telling me my EQ is wrong. The completion score going from 48% to 91% after two sessions felt genuinely motivating.",
    name: "James K.",
    tag: "Deep House · Logic Pro",
    scoreBefore: 48,
    scoreAfter: 91,
  },
];

export default function SocialProof() {
  return (
    <>
      {/* Stats strip */}
      <div className="w-full border-y border-border-subtle bg-surface/20 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-16">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-extrabold font-mono text-primary mb-1">
                {value}
              </p>
              <p className="text-xs font-mono text-muted uppercase tracking-widest">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Large single quote */}
      <section className="w-full py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Quote className="w-10 h-10 text-primary/30 mx-auto mb-8" />
          <blockquote
            className="social-proof-quote font-sans font-semibold text-foreground italic leading-snug mb-8"
            style={{ fontSize: "clamp(1.5rem, 3vw, 2.5rem)" }}
          >
            &ldquo;I had 47 unfinished tracks. Leetrack helped me finish 3 in the
            first week. The section-by-section breakdown is like having a
            producer friend finally tell you the truth.&rdquo;
          </blockquote>
          <cite className="text-sm font-mono text-muted not-italic">
            @marcust · Future Bass · FL Studio
          </cite>
        </div>
      </section>

      {/* Testimonials grid */}
      <section className="w-full pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4">
            Producers Who Finished
          </p>
          <h2
            className="font-sans font-extrabold tracking-tight text-foreground mb-12"
            style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)" }}
          >
            Real feedback from real sessions.
          </h2>

          <div className="testimonials-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ quote, name, tag, scoreBefore, scoreAfter }) => (
              <div
                key={name}
                className="testimonial-card p-6 rounded-2xl bg-surface border border-border-subtle flex flex-col gap-5 hover:-translate-y-0.5 transition-transform duration-300"
              >
                <Quote className="w-6 h-6 text-primary/25" />
                <p className="text-sm text-muted leading-relaxed flex-1">{quote}</p>
                <div className="border-t border-border-subtle pt-4 flex items-end justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground">{name}</p>
                    <p className="text-xs text-muted font-mono mt-0.5">{tag}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono text-muted mb-0.5">Score</p>
                    <p className="text-xs font-mono">
                      <span className="text-muted">{scoreBefore}%</span>
                      <span className="text-muted/50 mx-1">→</span>
                      <span className="text-primary font-bold">{scoreAfter}%</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
