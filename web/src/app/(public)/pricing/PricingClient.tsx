"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X, ArrowRight, ChevronDown, Loader2 } from "lucide-react";
import InnerPageScrollReveal from "@/components/marketing/InnerPageScrollReveal";

// ── Pricing data ──────────────────────────────────────────────────────────────

const PRICES = {
  pro: { monthly: "14.99", annual: "11.99" },
  studio: { monthly: "29.99", annual: "23.99" },
};

// ── Feature comparison table ──────────────────────────────────────────────────

type CellValue = string | boolean;

type TableRow = {
  label: string;
  free: CellValue;
  pro: CellValue;
  studio: CellValue;
};

const TABLE_ROWS: TableRow[] = [
  { label: "Track uploads / month",      free: "3",            pro: "25",          studio: "Unlimited" },
  { label: "Coaching sessions / month",  free: "3",            pro: "25",          studio: "Unlimited" },
  { label: "Chat coach",                 free: "10 msgs/day",  pro: "Unlimited",   studio: "Unlimited" },
  { label: "DAW support",               free: "1 DAW",        pro: "All DAWs",    studio: "All DAWs" },
  { label: "Genre library",             free: "5 genres",     pro: "Full (50+)",  studio: "Full (50+)" },
  { label: "Reference track comparison",free: false,          pro: true,          studio: true },
  { label: "Track history",             free: "30 days",      pro: "Full",        studio: "Full + AI Insights" },
  { label: "Progress dashboard",        free: "Basic",        pro: "Full",        studio: "Full + AI Insights" },
  { label: "Weekly challenges",         free: "View only",    pro: true,          studio: true },
  { label: "Export coaching notes",     free: false,          pro: "PDF / Markdown", studio: "PDF / Markdown" },
  { label: "Collaboration shares",      free: false,          pro: false,         studio: "5 / month" },
  { label: "Priority analysis speed",   free: "Standard",     pro: "Standard",    studio: "2× faster" },
];

// ── FAQ ───────────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    question: "What audio formats does Leetrack support?",
    answer:
      "Leetrack accepts WAV, MP3, and FLAC files — both full mixes and individual stems. Stems are analyzed separately for more accurate instrument-level feedback. There is no minimum track length; even an 8-bar loop gets useful coaching.",
  },
  {
    question: "How long does analysis take?",
    answer:
      "Most tracks are fully analyzed in under 60 seconds. BPM, key, and genre appear first while the deeper section-by-section analysis completes. Studio plan members get priority queue access for 2× faster results.",
  },
  {
    question: "Which DAWs are supported?",
    answer:
      "FL Studio, Ableton Live, Logic Pro, Studio One, Bitwig, Pro Tools, Cubase, Reaper, and GarageBand are all fully supported. Every coaching output references your specific DAW's terminology, keyboard shortcuts, and workflow. Free plan members get coaching for one selected DAW.",
  },
  {
    question: "How is Leetrack different from LANDR or RoEX?",
    answer:
      "LANDR and RoEX auto-master and auto-mix finished tracks. Leetrack never touches your audio — it coaches you through finishing your unfinished ones. The output is always text: specific, actionable suggestions in the language of your DAW. Your creative credit stays 100% with you.",
  },
  {
    question: "Can I cancel or change my plan at any time?",
    answer:
      "Yes. Cancel any time from your account settings — no penalties or locked-in periods. If you cancel, you keep access until the end of your billing period. Upgrading or downgrading takes effect on your next billing cycle.",
  },
  {
    question: "What happens when I hit my monthly session limit?",
    answer:
      "You'll see a notification when you're close. After reaching the limit, new uploads are paused until the next cycle resets. You can still access all previous coaching sessions and use the chat coach (Free: 10 msgs/day) for questions. Upgrading unlocks your limit immediately.",
  },
  {
    question: "Does Leetrack work for every genre?",
    answer:
      "Yes. The coaching engine is trained on 50+ genres from future bass and trap to lo-fi hip hop, techno, afrobeats, jazz, and beyond. The AI knows what arrangement templates, instruments, and energy patterns each genre expects — and coaches accordingly.",
  },
  {
    question: "Is my audio stored on Leetrack's servers?",
    answer:
      "Uploaded audio is stored securely in encrypted cloud storage and used only for analysis. We never share, sell, or use your audio for any purpose beyond generating your coaching feedback. You can delete any uploaded track and its associated data from your account at any time.",
  },
];

// ── Cell renderer helper ──────────────────────────────────────────────────────

function TableCell({
  value,
  accent,
}: {
  value: CellValue;
  accent: "primary" | "accent" | "secondary";
}) {
  if (value === true) {
    const colorClass =
      accent === "accent"
        ? "text-accent"
        : accent === "secondary"
        ? "text-secondary"
        : "text-primary";
    return (
      <td className="py-3.5 px-4 text-center">
        <Check className={`w-4 h-4 mx-auto ${colorClass}`} />
      </td>
    );
  }
  if (value === false) {
    return (
      <td className="py-3.5 px-4 text-center">
        <X className="w-4 h-4 mx-auto text-muted/30" />
      </td>
    );
  }
  return (
    <td className="py-3.5 px-4 text-center text-sm text-muted font-sans">
      {value}
    </td>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PricingClient() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const proPrice = isAnnual ? PRICES.pro.annual : PRICES.pro.monthly;
  const studioPrice = isAnnual ? PRICES.studio.annual : PRICES.studio.monthly;

  const handleCheckout = async (plan: string) => {
    setLoadingPlan(plan);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Checkout failed. Please try again.");
        setLoadingPlan(null);
      }
    } catch {
      alert("Connection error. Please try again.");
      setLoadingPlan(null);
    }
  };

  return (
    <div
      className="flex flex-col w-full relative overflow-hidden"
      style={{ backgroundImage: "none" }}
    >
      <InnerPageScrollReveal />
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(166,236,224,0.05) 0%, transparent 65%)",
        }}
      />

      {/* ── HERO ── */}
      <section className="w-full pt-24 pb-16 md:pt-32 md:pb-20 px-6 flex flex-col items-center text-center relative z-10 reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-6 reveal-item">
            Pricing
          </p>
          <h1
            className="font-sans font-extrabold tracking-tight text-foreground mb-6 leading-[1.05] reveal-item"
            style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
          >
            Simple pricing for{" "}
            <span className="text-primary">every producer</span>
          </h1>
          <p className="text-lg text-muted font-sans leading-relaxed max-w-xl mx-auto reveal-item">
            Start free. Upgrade only when you&apos;re ready. Cancel anytime, no
            questions asked.
          </p>
        </div>

        {/* Annual / Monthly toggle */}
        <div className="flex items-center gap-4 mt-10 reveal-item">
          <span
            className={`text-sm font-semibold transition-colors ${
              !isAnnual ? "text-foreground" : "text-muted"
            }`}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            aria-label="Toggle annual billing"
            className={`relative w-12 h-6 rounded-full transition-colors ${
              isAnnual
                ? "bg-secondary"
                : "bg-surface border border-border-subtle"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                isAnnual ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
          <span
            className={`text-sm font-semibold transition-colors ${
              isAnnual ? "text-foreground" : "text-muted"
            }`}
          >
            Annual
            <span className="ml-2 text-[10px] font-bold font-mono text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
              Save 20%
            </span>
          </span>
        </div>
      </section>

      {/* ── PRICING CARDS ── */}
      <section className="w-full pb-20 px-6 relative z-10 reveal-group">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">

          {/* Free */}
          <div className="pricing-card relative flex flex-col gap-6 p-8 rounded-2xl bg-surface/60 border border-border-subtle hover:border-primary/25 transition-colors reveal-item">
            <div>
              <p className="text-xs font-mono text-muted uppercase tracking-widest mb-3">
                Free
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold font-sans text-foreground">
                  $0
                </span>
                <span className="text-sm text-muted">/ forever</span>
              </div>
              <p className="text-sm text-muted font-sans mt-3 leading-relaxed">
                Get started and see if coaching fits your process.
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 flex-1">
              {[
                "3 coaching sessions / month",
                "3 track uploads / month",
                "10 chat messages / day",
                "1 DAW coaching",
                "5 genres from the library",
                "30-day track history",
                "Basic progress dashboard",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                  <Check className="w-4 h-4 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </ul>

            <Link
              href="/login"
              className="w-full text-center text-sm font-bold py-3 rounded-full border border-border-subtle text-foreground hover:border-primary/30 hover:bg-surface transition-colors"
            >
              Get Started Free
            </Link>
          </div>

          {/* Pro — highlighted with Royal Gold */}
          <div className="pricing-card relative flex flex-col gap-6 p-8 rounded-2xl bg-surface border-2 border-accent shadow-[0_20px_50px_rgba(244,211,94,0.08)] md:scale-105 reveal-item">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-accent text-background text-[10px] font-mono font-black px-4 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
              Most Popular
            </span>

            <div>
              <p className="text-xs font-mono text-accent uppercase tracking-widest mb-3">
                Pro
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold font-sans text-foreground">
                  ${proPrice}
                </span>
                <span className="text-sm text-muted">/ month</span>
              </div>
              {isAnnual && (
                <p className="text-xs font-mono text-muted mt-1">
                  Billed annually · saves 20%
                </p>
              )}
              <p className="text-sm text-muted font-sans mt-3 leading-relaxed">
                For serious producers who want to finish more tracks, faster.
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 flex-1">
              {[
                "25 coaching sessions / month",
                "25 track uploads / month",
                "Unlimited chat coach",
                "All DAWs supported",
                "Full genre library (50+ genres)",
                "Reference track comparison",
                "Full track history",
                "Full progress dashboard",
                "Participate in weekly challenges",
                "Export coaching notes (PDF / Markdown)",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                  <Check className="w-4 h-4 shrink-0 text-accent" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() =>
                handleCheckout(isAnnual ? "pro_annual" : "pro_monthly")
              }
              disabled={loadingPlan !== null}
              className="w-full text-center text-sm font-bold py-3 rounded-full bg-secondary text-white hover:bg-secondary/90 shadow-[0_0_15px_rgba(4,150,255,0.2)] hover:shadow-[0_0_25px_rgba(4,150,255,0.35)] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loadingPlan === "pro_monthly" ||
              loadingPlan === "pro_annual" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Start Pro"
              )}
            </button>
            <p className="text-[9px] font-mono text-muted/50 uppercase tracking-widest text-center -mt-3">
              Secure checkout via Stripe · Cancel anytime
            </p>
          </div>

          {/* Studio */}
          <div className="pricing-card relative flex flex-col gap-6 p-8 rounded-2xl bg-surface border border-border-subtle hover:border-primary/25 transition-colors reveal-item">
            <div>
              <p className="text-xs font-mono text-secondary uppercase tracking-widest mb-3">
                Studio
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold font-sans text-foreground">
                  ${studioPrice}
                </span>
                <span className="text-sm text-muted">/ month</span>
              </div>
              {isAnnual && (
                <p className="text-xs font-mono text-muted mt-1">
                  Billed annually · saves 20%
                </p>
              )}
              <p className="text-sm text-muted font-sans mt-3 leading-relaxed">
                For power users who produce daily and want every advantage.
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 flex-1">
              {[
                "Unlimited coaching sessions",
                "Unlimited track uploads",
                "Unlimited chat coach",
                "All DAWs supported",
                "Full genre library (50+ genres)",
                "Reference track comparison",
                "Full history + AI insights",
                "Full progress dashboard + insights",
                "5 collaboration shares / month",
                "Priority analysis (2× faster)",
                "Export coaching notes (PDF / Markdown)",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                  <Check className="w-4 h-4 shrink-0 text-secondary" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() =>
                handleCheckout(isAnnual ? "studio_annual" : "studio_monthly")
              }
              disabled={loadingPlan !== null}
              className="w-full text-center text-sm font-bold py-3 rounded-full border border-border-subtle text-foreground hover:border-secondary/30 hover:bg-secondary/5 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loadingPlan === "studio_monthly" ||
              loadingPlan === "studio_annual" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Go Studio"
              )}
            </button>
          </div>
        </div>

        {/* Trust line */}
        <p className="text-center text-xs font-mono text-muted/50 uppercase tracking-widest mt-10">
          No credit card required to start · Cancel anytime · Secure checkout
          via Stripe
        </p>
      </section>

      {/* ── FEATURE COMPARISON TABLE ── */}
      <section className="w-full py-20 px-6 border-t border-border-subtle reveal-group">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4 reveal-item">
            Compare Plans
          </p>
          <h2
            className="font-sans font-extrabold tracking-tight text-foreground mb-12 reveal-item"
            style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
          >
            Everything side by side
          </h2>

          <div className="overflow-x-auto reveal-item">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="py-4 px-4 text-left text-xs font-mono text-muted uppercase tracking-widest w-1/2">
                    Feature
                  </th>
                  <th className="py-4 px-4 text-center text-xs font-mono text-muted uppercase tracking-widest">
                    Free
                  </th>
                  <th className="py-4 px-4 text-center text-xs font-mono text-accent uppercase tracking-widest">
                    Pro
                  </th>
                  <th className="py-4 px-4 text-center text-xs font-mono text-secondary uppercase tracking-widest">
                    Studio
                  </th>
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((row, i) => (
                  <tr
                    key={row.label}
                    className={`border-b border-border-subtle/50 ${
                      i % 2 === 0 ? "" : "bg-surface/30"
                    }`}
                  >
                    <td className="py-3.5 px-4 text-sm text-foreground font-sans">
                      {row.label}
                    </td>
                    <TableCell value={row.free} accent="primary" />
                    <TableCell value={row.pro} accent="accent" />
                    <TableCell value={row.studio} accent="secondary" />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="w-full py-20 px-6 border-t border-border-subtle reveal-group">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-mono text-primary uppercase tracking-widest mb-4 reveal-item">
            FAQ
          </p>
          <h2
            className="font-sans font-extrabold tracking-tight text-foreground mb-12 reveal-item"
            style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
          >
            Common questions
          </h2>

          <div className="flex flex-col divide-y divide-border-subtle">
            {FAQ_ITEMS.map((item, i) => (
              <div key={i} className="reveal-item">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 py-5 text-left group"
                >
                  <span className="text-base font-semibold font-sans text-foreground group-hover:text-primary transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <p className="pb-5 text-sm text-muted font-sans leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative w-full py-32 px-6 text-center overflow-hidden border-t border-border-subtle reveal-group">
        {/* Ambient glow — Royal Gold tint (matches FinalCTA) */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, rgba(244,211,94,0.07) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          <h2
            className="font-sans font-extrabold tracking-tight text-foreground leading-[0.9] mb-12 reveal-item"
            style={{ fontSize: "clamp(3rem, 7vw, 6rem)" }}
          >
            Start free today.
            <br />
            <span className="text-primary">Finish a track</span> this week.
          </h2>

          <Link
            href="/login"
            className="inline-flex items-center gap-3 bg-secondary text-white font-bold text-lg px-10 py-4 rounded-full transition-transform hover:scale-105 shadow-[0_0_25px_rgba(4,150,255,0.25)] hover:shadow-[0_0_45px_rgba(4,150,255,0.45)] reveal-item"
          >
            Start Free — No Credit Card
            <ArrowRight className="w-5 h-5" />
          </Link>

          <p className="text-sm text-muted font-mono mt-6 reveal-item">
            3 free sessions per month · Cancel anytime
          </p>
        </div>
      </section>
    </div>
  );
}
