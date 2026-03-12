import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "3 tracks / month",
      "1 DAW coaching",
      "10 chat messages / day",
      "30-day track history",
    ],
    cta: "Start Free",
    href: "/login",
    isPro: false,
  },
  {
    name: "Pro",
    price: "$14.99",
    period: "/ month",
    features: [
      "25 tracks / month",
      "All DAWs supported",
      "Unlimited chat coach",
      "Export notes (PDF/Markdown)",
      "Full track history",
    ],
    cta: "Go Pro",
    href: "/pricing",
    isPro: true,
  },
  {
    name: "Studio",
    price: "$29.99",
    period: "/ month",
    features: [
      "Unlimited tracks",
      "All DAWs + AI Insights",
      "Priority analysis (2× faster)",
      "5 collaboration shares / month",
      "Full history + pattern detection",
    ],
    cta: "Go Studio",
    href: "/pricing",
    isPro: false,
  },
];

export default function PricingTeaser() {
  return (
    <section className="pricing-section w-full py-24 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Eyebrow */}
        <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4">
          Pricing
        </p>

        {/* Heading */}
        <h2
          className="font-sans font-extrabold tracking-tight text-foreground mb-4"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
        >
          Simple pricing. Start free.
        </h2>
        <p className="text-muted mb-14">
          Start free. Upgrade only when you&apos;re ready.
        </p>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {PLANS.map(({ name, price, period, features, cta, href, isPro }) => (
            <div
              key={name}
              className={`pricing-card relative flex flex-col gap-6 p-8 rounded-2xl ${
                isPro
                  ? "bg-surface border-2 border-accent shadow-[0_20px_50px_rgba(244,211,94,0.08)] md:scale-105"
                  : "bg-surface/60 border border-border-subtle"
              }`}
            >
              {isPro && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent text-background text-[10px] font-mono font-black px-4 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">{name}</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold font-sans text-foreground">
                    {price}
                  </span>
                  <span className="text-sm text-muted">{period}</span>
                </div>
              </div>

              <ul className="flex flex-col gap-3 flex-1">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                    <Check
                      className={`w-4 h-4 shrink-0 ${isPro ? "text-accent" : "text-primary"}`}
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={href}
                className={`w-full text-center text-sm font-bold py-3 rounded-full transition-colors ${
                  isPro
                    ? "bg-secondary text-white hover:bg-secondary/90 shadow-[0_0_15px_rgba(4,150,255,0.2)]"
                    : "border border-border-subtle text-foreground hover:border-primary/30 hover:bg-surface"
                }`}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Trust line */}
        <p className="text-center text-xs font-mono text-muted/60 mt-8 uppercase tracking-widest">
          No credit card required · Cancel anytime · Secure checkout via Stripe
        </p>

        <div className="text-center mt-6">
          <Link
            href="/pricing"
            className="text-sm text-primary hover:text-primary/70 transition-colors underline underline-offset-4"
          >
            See full feature comparison →
          </Link>
        </div>
      </div>
    </section>
  );
}
